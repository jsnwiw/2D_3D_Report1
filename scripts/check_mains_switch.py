with open('js/main-desktop.js', 'r', encoding='utf-8') as f:
    d = f.read()
idx = d.find('btn-switch-to-mobile')
print('main-desktop.js:\n', d[idx-50:idx+350])

with open('js/main-mobile.js', 'r', encoding='utf-8') as f:
    m = f.read()
idx2 = m.find('btn-switch-to-desktop')
print('main-mobile.js:\n', m[idx2-50:idx2+350])
