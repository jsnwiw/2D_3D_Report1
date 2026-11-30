with open('js/ui.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
exports = re.findall(r'export\s+(?:function|const|let|var)\s+([a-zA-Z0-9_]+)', text)
print('Exports from ui.js:', exports)
