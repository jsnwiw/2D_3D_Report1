with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'<[a-zA-Z0-9]+[^>]*id="[^"]*menu[^"]*"[^>]*>', text)
print(matches)
matches_drawer = re.findall(r'<[a-zA-Z0-9]+[^>]*class="[^"]*menu[^"]*"[^>]*>', text)
print(matches_drawer)
