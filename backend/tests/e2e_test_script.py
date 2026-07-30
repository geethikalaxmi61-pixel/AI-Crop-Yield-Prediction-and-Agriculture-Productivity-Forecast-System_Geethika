import requests
import time
import os

API = "http://127.0.0.1:8000"


def main():
    email = f"e2e_user_{int(time.time())}@example.com"
    password = "Password123!"
    name = "E2E Tester"
    role = "Farmer"

    print("Registering user...", email)
    r = requests.post(f"{API}/register", json={"name": name, "email": email, "password": password, "role": role})
    print(r.status_code, r.text)

    print("Logging in...")
    r = requests.post(f"{API}/login", json={"email": email, "password": password})
    print(r.status_code, r.text)
    if r.status_code != 200:
        print("Login failed")
        return 1
    token = r.json()["access_token"]

    headers = {"Authorization": f"Bearer {token}"}

    # create a small csv file
    csv_path = os.path.join(os.path.dirname(__file__), "test_upload.csv")
    with open(csv_path, "w", encoding="utf-8") as f:
        f.write("crop,yield,region\nmaize,10,west\n")

    print("Uploading dataset...", csv_path)
    with open(csv_path, "rb") as fh:
        files = {"file": ("test_upload.csv", fh, "text/csv")}
        r = requests.post(f"{API}/upload", headers=headers, files=files)
    print(r.status_code, r.text)
    if r.status_code != 201:
        print("Upload failed")
        return 1

    print("Listing datasets...")
    r = requests.get(f"{API}/datasets", headers=headers)
    print(r.status_code, r.text)

    return 0


if __name__ == '__main__':
    raise SystemExit(main())
