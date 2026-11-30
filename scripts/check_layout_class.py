with open('js/renderer3d.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
match = re.search(r'function updateDeviceLayoutClass[\s\S]*?^}', text, re.MULTILINE)
if match:
    print(match.group())
