"""Check which API base URL the deployed Vercel frontend calls."""
import re
import requests

html = requests.get("https://autogenius-ai.vercel.app/", timeout=30).text
print("index.html fetched:", len(html), "bytes")
assets = re.findall(r'src="(/assets/[^"]+)"', html)
print("script assets:", assets)
for a in assets:
    js = requests.get(f"https://autogenius-ai.vercel.app{a}", timeout=30).text
    print(f"--- {a} ({len(js)} bytes)")
    print("calls onrender backend:", "onrender.com" in js)
    print('contains baseURL "/api":', 'baseURL:"/api"' in js or "baseURL: '/api'" in js or 'baseURL:"/api"' in js)
    # find the axios baseURL value
    m = re.findall(r'baseURL[:=][^,}]{0,120}', js)
    print("baseURL occurrences:", m[:5])
