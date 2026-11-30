with open('desktop/desktop.html', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('class="menu-content"')
print(text[idx-50:idx+250])
