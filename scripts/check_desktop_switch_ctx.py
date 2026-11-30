with open('desktop/desktop.html', 'r', encoding='utf-8') as f:
    d = f.read()

idx = d.find('btn-switch-to-mobile')
print(d[idx-200:idx+400])
