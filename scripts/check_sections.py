import re

with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

headers = re.findall(r'class="accordion-header"[^>]*>([\s\S]*?)</div>', text)
for h in headers:
    clean = re.sub(r'<[^>]+>', '', h).strip()
    print(clean)
