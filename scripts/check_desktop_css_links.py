with open('desktop/desktop.html', 'r', encoding='utf-8') as f:
    d = f.read()
with open('mobile/mobile.html', 'r', encoding='utf-8') as f:
    m = f.read()

import re
print('desktop stylesheets:', re.findall(r'<link[^>]*rel="stylesheet"[^>]*>', d))
print('mobile stylesheets:', re.findall(r'<link[^>]*rel="stylesheet"[^>]*>', m))
