with open('js/main.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
m1 = re.search(r'import\s+\{[^}]+\}\s+from\s+[\'\"]./ui\.js[\'\"]', text)
if m1:
    print('UI import:', m1.group())

m2 = re.search(r'async function bootstrapApp[\s\S]*?^}', text, re.MULTILINE)
if m2:
    print('bootstrapApp:', m2.group())
