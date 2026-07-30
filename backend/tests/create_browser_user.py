import requests
API='http://127.0.0.1:8000'
email='browser_test@example.com'
password='BrowserPass123!'
name='Browser Test'
role='Farmer'
print('Registering', email)
r=requests.post(f'{API}/register', json={'name':name,'email':email,'password':password,'role':role})
print('Status', r.status_code, r.text)
