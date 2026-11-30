with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('<div class="top-bar-right">')
print(text[idx:idx+350])
