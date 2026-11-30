with open('js/renderer3d.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r'resize', text, re.IGNORECASE)]
for idx in matches[:10]:
    print(text[idx-50:idx+150])
    print('---')
