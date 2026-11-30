with open('css/figma-glass.css', 'r', encoding='utf-8') as f:
    text = f.read()

import re
root_match = re.search(r':root\s*\{[\s\S]*?\}', text)
if root_match:
    print(root_match.group()[:1500])
