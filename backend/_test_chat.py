import asyncio
import json
import urllib.request

# Login
data = json.dumps({'email': 'test3@test.com', 'password': 'test'}).encode()
req = urllib.request.Request('http://127.0.0.1:8000/api/auth/login', data=data, headers={'Content-Type': 'application/json'})
res = json.loads(urllib.request.urlopen(req, timeout=10).read())
token = res['access_token']
print(f"Logged in, token: {token[:20]}...")

# Test chat send
print("\nSending chat message...")
data = json.dumps({'message': 'Hello, what can you help me with?'}).encode()
req = urllib.request.Request('http://127.0.0.1:8000/api/chat/send', data=data, headers={
    'Content-Type': 'application/json',
    'Authorization': f'Bearer {token}'
})
try:
    res = urllib.request.urlopen(req, timeout=90)
    result = json.loads(res.read())
    print(f"SUCCESS! Response:")
    print(f"  Role: {result['role']}")
    print(f"  Content: {result['content'][:200]}...")
    print(f"  ID: {result['id']}")
except Exception as e:
    print(f"FAILED: {e}")
