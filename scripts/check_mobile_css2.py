with open('css/mobile.css', 'r', encoding='utf-8') as f:
    text = f.read()

lines = text.splitlines()
print('\n'.join(lines[80:180]))
