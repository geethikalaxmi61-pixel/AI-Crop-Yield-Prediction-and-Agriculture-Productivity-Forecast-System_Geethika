import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from database.database import close_mongo_connection, connect_to_mongo


async def main() -> None:
    db = await connect_to_mongo()
    print(type(db).__name__)
    await close_mongo_connection()


asyncio.run(main())
