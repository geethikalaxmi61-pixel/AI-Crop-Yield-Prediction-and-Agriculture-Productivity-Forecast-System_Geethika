from authentication.service import AuthService


def test_hash_and_verify_password() -> None:
    password = "SecurePass123!"
    hashed_password = AuthService.hash_password(password)

    assert isinstance(hashed_password, str)
    assert hashed_password.startswith("$2")
    assert AuthService.verify_password(password, hashed_password)
    assert not AuthService.verify_password("WrongPassword!", hashed_password)


def test_serialize_user_hides_password_hash() -> None:
    user_document = {
        "_id": "507f191e810c19729de860ea",
        "name": "Alice",
        "email": "alice@example.com",
        "role": "Farmer",
        "created_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc),
        "updated_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc),
        "password_hash": "$2b$12$invalidhash",
    }

    serialized = AuthService.serialize_user(user_document)

    assert serialized["id"] == str(user_document["_id"])
    assert "password_hash" not in serialized
    assert serialized["email"] == "alice@example.com"
    assert serialized["role"] == "Farmer"
