import requests, time
API='http://127.0.0.1:8000'
email=f'temp_user_{int(time.time())}@example.com'
password='TempPass123!'
name='Temp User'
role='Farmer'
print('Registering', email)
r=requests.post(f'{API}/register', json={'name':name,'email':email,'password':password,'role':role})
print('Register status', r.status_code, r.text)
print('Logging in')
r=requests.post(f'{API}/login', json={'email':email,'password':password})
print('Login status', r.status_code, r.text)
if r.status_code==200:
    data=r.json()
    print('Access token present:', 'access_token' in data)
    print('User present in response:', 'user' in data)
