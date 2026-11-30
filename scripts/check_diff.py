with open('desktop/desktop.html', 'r', encoding='utf-8') as f:
    d = f.read()
with open('mobile/mobile.html', 'r', encoding='utf-8') as f:
    m = f.read()

import re
print('desktop scripts:', re.findall(r'<script.*?</script>', d, re.DOTALL))
print('mobile scripts:', re.findall(r'<script.*?</script>', m, re.DOTALL))
