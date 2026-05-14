import urllib.request
import json

url = 'https://generativelanguage.googleapis.com/v1/models/THIS_MODEL_DOES_NOT_EXIST_BLAH:generateContent?key=FAKE_KEY'
data = json.dumps({'contents': [{'parts':[{'text': 'hello'}]}]}).encode('utf-8')
headers = {'Content-Type': 'application/json'}
req = urllib.request.Request(url, data=data, headers=headers)

try:
    urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    print(f'Status: {e.code}')
    print(e.read().decode())
