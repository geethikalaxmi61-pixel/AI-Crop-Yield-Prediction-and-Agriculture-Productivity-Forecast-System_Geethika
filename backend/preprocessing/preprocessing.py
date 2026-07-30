"""Data preprocessing utilities for YieldSense AI.

This module loads uploaded CSV files, validates their structure, cleans them,
and prepares a preprocessing summary that can be persisted to MongoDB.
"""

import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    import pandas as pd
except Exception:  # pragma: no cover - pandas optional for lightweight auth flows
    pd = None
from fastapi import HTTPException, status

try:
    from ..database.database import get_collection
except ImportError:  # pragma: no cover - supports script-style execution
    from database.database import get_collection


class PreprocessingService:
    """Service for cleaning uploaded crop datasets."""

    @staticmethod
    def read_csv(file_path: str) -> pd.DataFrame:
        """Load a CSV file into a pandas DataFrame."""
        if pd is None:
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Server missing pandas dependency for preprocessing")
        return pd.read_csv(file_path)

    @staticmethod
    def validate_required_columns(dataframe: pd.DataFrame) -> None:
        """Ensure the dataframe contains the fields required by the project."""
        required_columns = ["crop", "yield", "region"]
        missing_columns = [column for column in required_columns if column not in dataframe.columns]
        if missing_columns:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Missing required columns: {', '.join(missing_columns)}",
            )

    @staticmethod
    def remove_duplicates(dataframe: pd.DataFrame) -> pd.DataFrame:
        """Remove duplicate rows from the dataframe."""
        return dataframe.drop_duplicates().reset_index(drop=True)

    @staticmethod
    def handle_missing_values(dataframe: pd.DataFrame) -> pd.DataFrame:
        """Fill missing values using numeric and categorical defaults."""
        cleaned = dataframe.copy()
        for column in cleaned.columns:
            if cleaned[column].dtype.kind in "ifc":
                cleaned[column] = cleaned[column].fillna(0)
            else:
                cleaned[column] = cleaned[column].fillna("unknown")
        return cleaned

    @staticmethod
    def convert_dtypes(dataframe: pd.DataFrame) -> pd.DataFrame:
        """Convert relevant columns to more useful numeric dtypes."""
        cleaned = dataframe.copy()
        for column in ["yield"]:
            if column in cleaned.columns:
                cleaned[column] = pd.to_numeric(cleaned[column], errors="coerce").fillna(0)
        return cleaned

    @staticmethod
    def normalize_numerical_values(dataframe: pd.DataFrame) -> pd.DataFrame:
        """Scale numeric columns to a standard range of 0 to 1."""
        cleaned = dataframe.copy()
        numeric_columns = [column for column in cleaned.columns if cleaned[column].dtype.kind in "ifc"]
        for column in numeric_columns:
            if cleaned[column].nunique() > 1:
                min_value = cleaned[column].min()
                max_value = cleaned[column].max()
                if max_value != min_value:
                    cleaned[column] = (cleaned[column] - min_value) / (max_value - min_value)
        return cleaned

    @staticmethod
    def encode_categorical_values(dataframe: pd.DataFrame) -> pd.DataFrame:
        """Encode categorical values using label encoding."""
        cleaned = dataframe.copy()
        for column in cleaned.columns:
            if cleaned[column].dtype == "object":
                mapping = {value: index for index, value in enumerate(sorted(set(cleaned[column].tolist())))}
                cleaned[column] = cleaned[column].map(mapping)
        return cleaned

    @staticmethod
    def generate_summary(dataframe: pd.DataFrame) -> dict[str, Any]:
        """Create a summary of the cleaned dataset."""
        return {
            "rows": int(len(dataframe)),
            "columns": list(dataframe.columns),
            "column_types": {column: str(dtype) for column, dtype in dataframe.dtypes.items()},
            "generated_at": datetime.now(timezone.utc).isoformat(),
        }

    @staticmethod
    async def preprocess_dataset(dataset_id: str, current_user: dict[str, Any]) -> dict[str, Any]:
        """Run preprocessing for a single dataset and store the cleaned data in MongoDB."""
        collection = await get_collection("uploaded_files")
        dataset = await collection.find_one({"_id": dataset_id})

        if not dataset:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")

        if current_user.get("role") != "Admin" and dataset.get("uploaded_by") != current_user.get("email"):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

        file_path = dataset.get("stored_path")
        if not file_path or not os.path.exists(file_path):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Stored dataset file not found")

        dataframe = PreprocessingService.read_csv(file_path)
        PreprocessingService.validate_required_columns(dataframe)
        dataframe = PreprocessingService.remove_duplicates(dataframe)
        dataframe = PreprocessingService.handle_missing_values(dataframe)
        dataframe = PreprocessingService.convert_dtypes(dataframe)
        dataframe = PreprocessingService.normalize_numerical_values(dataframe)
        dataframe = PreprocessingService.encode_categorical_values(dataframe)
        summary = PreprocessingService.generate_summary(dataframe)

        cleaned_collection = await get_collection("crop_data")
        cleaned_document = {
            "dataset_id": dataset_id,
            "uploaded_by": dataset.get("uploaded_by"),
            "role": dataset.get("role", "Farmer"),
            "cleaned_data": dataframe.to_dict(orient="records"),
            "preprocessing_summary": summary,
            "processed_at": datetime.now(timezone.utc),
        }

        await cleaned_collection.insert_one(cleaned_document)
        return {
            "dataset_id": dataset_id,
            "message": "Preprocessing completed successfully",
            "preprocessing_summary": summary,
        }
