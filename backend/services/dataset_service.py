"""Dataset upload and management service for YieldSense AI.

This module handles CSV validation, pandas-based inspection, file persistence,
and MongoDB metadata storage for uploaded datasets.
"""

import os
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from bson import ObjectId

try:
    import pandas as pd
except Exception:  # pragma: no cover - pandas optional for lightweight auth flows
    pd = None
from fastapi import HTTPException, UploadFile, status

try:
    from ..authentication.service import AuthService
    from ..database.database import get_collection
except ImportError:  # pragma: no cover - supports script-style execution
    from authentication.service import AuthService
    from database.database import get_collection

UPLOAD_DIRECTORY = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIRECTORY.mkdir(parents=True, exist_ok=True)


class DatasetService:
    """Business logic for dataset uploads and dataset queries."""

    @staticmethod
    async def upload_dataset(file: UploadFile, current_user: dict[str, Any]) -> dict[str, Any]:
        """Validate, store, and record a CSV dataset upload."""
        if not file.filename:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Filename is required")

        if not file.filename.lower().endswith(('.csv', '.xlsx')):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only CSV and XLSX files are supported")

        file_path = UPLOAD_DIRECTORY / file.filename
        with file_path.open("wb") as destination:
            shutil.copyfileobj(file.file, destination)

        if pd is None:
            # pandas not installed — dataset uploads require pandas
            file_path.unlink(missing_ok=True)
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Server missing pandas dependency for dataset parsing")

        try:
            if file.filename.lower().endswith('.xlsx'):
                dataframe = pd.read_excel(file_path)
            else:
                dataframe = pd.read_csv(file_path)
        except Exception as exc:
            file_path.unlink(missing_ok=True)
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to read CSV file") from exc

        if dataframe.empty:
            file_path.unlink(missing_ok=True)
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded CSV file is empty")

        required_columns = ["crop", "yield", "region"]
        missing_columns = [column for column in required_columns if column not in dataframe.columns]
        if missing_columns:
            file_path.unlink(missing_ok=True)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"CSV is missing required columns: {', '.join(missing_columns)}",
            )

        dataframe = dataframe.drop_duplicates()
        dataframe = dataframe.fillna(0)
        file_size = file_path.stat().st_size
        columns = list(dataframe.columns)
        rows = int(len(dataframe))

        collection = await get_collection("datasets")
        document = {
            "userId": current_user.get("id"),
            "datasetName": Path(file.filename).stem,
            "originalFileName": file.filename,
            "filePath": str(file_path),
            "fileSize": file_size,
            "uploadedAt": datetime.now(timezone.utc),
            "status": "Uploaded",
        }

        result = await collection.insert_one(document)
        document["id"] = str(result.inserted_id)
        return document

    @staticmethod
    async def list_datasets(current_user: dict[str, Any], include_all: bool = False) -> list[dict[str, Any]]:
        """Return datasets visible to the current user."""
        collection = await get_collection("datasets")
        if include_all:
            cursor = collection.find().sort("uploadedAt", -1)
        else:
            cursor = collection.find({"userId": current_user.get("id")}).sort("uploadedAt", -1)

        datasets = []
        async for item in cursor:
            item["id"] = str(item["_id"])
            item.pop("_id", None)
            item["status"] = item.get("status", "Uploaded")
            # adapt old name mapping if present
            if "stored_path" in item and "filePath" not in item:
                item["filePath"] = item.pop("stored_path")
            if "filename" in item and "originalFileName" not in item:
                item["originalFileName"] = item.pop("filename")
            if "datasetName" not in item:
                item["datasetName"] = Path(item.get("originalFileName", "")).stem
            datasets.append(item)

        return datasets

    @staticmethod
    async def get_dataset(dataset_id: str) -> dict[str, Any]:
        """Get a specific dataset by ID."""
        collection = await get_collection("datasets")
        try:
            dataset_object_id = ObjectId(dataset_id)
        except Exception:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")

        document = await collection.find_one({"_id": dataset_object_id})
        if not document:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")
        document["id"] = str(document["_id"])
        document.pop("_id", None)
        document["status"] = document.get("status", "Uploaded")
        # normalize legacy fields
        if "stored_path" in document and "filePath" not in document:
            document["filePath"] = document.pop("stored_path")
        if "filename" in document and "originalFileName" not in document:
            document["originalFileName"] = document.pop("filename")
        return document

    @staticmethod
    async def delete_dataset(dataset_id: str) -> dict[str, str]:
        """Delete a dataset record and its stored file."""
        collection = await get_collection("datasets")
        try:
            dataset_object_id = ObjectId(dataset_id)
        except Exception:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")

        document = await collection.find_one({"_id": dataset_object_id})
        if not document:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")

        stored_path = document.get("filePath") or document.get("stored_path")
        if stored_path and os.path.exists(stored_path):
            os.remove(stored_path)
        await collection.delete_one({"_id": dataset_object_id})
        return {"message": "Dataset deleted successfully"}

    @staticmethod
    async def get_dashboard_statistics(current_user: dict[str, Any]) -> dict[str, Any]:
        """Return user-specific dashboard statistics."""
        collection = await get_collection("datasets")
        users_collection = await get_collection("users")

        if current_user.get("role") == "Admin":
            query = {}
        else:
            query = {"userId": current_user.get("id")}

        total_uploads = await collection.count_documents(query)
        processed_files = await collection.count_documents({**query, "processed": True})
        total_storage = 0
        recent_activity = []

        async for document in collection.find(query).sort("uploadedAt", -1).limit(5):
            total_storage += document.get("fileSize", 0)
            recent_activity.append({
                "datasetName": document.get("datasetName"),
                "originalFileName": document.get("originalFileName"),
                "userId": document.get("userId"),
                "uploadedAt": document.get("uploadedAt"),
                "status": document.get("status", "Uploaded"),
            })

        result = {
            "total_uploads": total_uploads,
            "processed_files": processed_files,
            "storage_used": total_storage,
            "last_upload": recent_activity[0]["uploadedAt"] if recent_activity else None,
            "recent_activity": recent_activity,
            "total_datasets": total_uploads,
        }

        if current_user.get("role") == "Admin":
            result["total_users"] = await users_collection.count_documents({})
            result["recent_users"] = []
            async for user_doc in users_collection.find().sort("created_at", -1).limit(5):
                result["recent_users"].append({
                    "name": user_doc.get("name"),
                    "email": user_doc.get("email"),
                    "role": user_doc.get("role"),
                    "created_at": user_doc.get("created_at"),
                })

        return result
