import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from authentication.service import AuthService


async def main() -> None:
    password = 'TestPassword123!'
    hashed = AuthService.hash_password(password)
    print('hash_ok', hashed.startswith('$2'))
    print('verify_ok', AuthService.verify_password(password, hashed))
    token = AuthService.create_access_token({'sub': 'demo@example.com', 'role': 'Farmer'})
    print('token_ok', bool(token))
    payload = AuthService.decode_access_token(token)
    print('payload_sub', payload.get('sub'))


asyncio.run(main())
