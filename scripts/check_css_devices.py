import glob

for f in ['css/common.css', 'css/desktop.css', 'css/mobile.css', 'css/figma-glass.css']:
    with open(f, 'r', encoding='utf-8') as fp:
        c = fp.read()
    for kw in ['device-mobile', 'device-laptop', 'device-desktop', 'device-tablet']:
        if kw in c:
            print(f'{f} contains {kw}')
