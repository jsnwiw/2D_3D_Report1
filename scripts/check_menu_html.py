with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
m = re.search(r'<div id=.menu-panel.[\s\S]{0,500}', text)
if m:
    print(m.group())
