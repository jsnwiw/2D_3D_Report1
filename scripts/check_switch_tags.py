with open('desktop/desktop.html', 'r', encoding='utf-8') as f:
    d = f.read()

import re
m = re.search(r'.{0,150}btn-switch-to-mobile.{0,150}', d)
if m:
    print('desktop switch:', m.group())

with open('mobile/mobile.html', 'r', encoding='utf-8') as f:
    m = f.read()
m2 = re.search(r'.{0,150}btn-switch-to-desktop.{0,150}', m)
if m2:
    print('mobile switch:', m2.group())
