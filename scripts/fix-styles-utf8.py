from pathlib import Path

p = Path('src/styles.css')
raw = p.read_bytes()
text = raw.decode('cp1252')
for old, new in {
    '\u2014': '-',
    '\u2013': '-',
    '\u2018': "'",
    '\u2019': "'",
    '\u201c': '"',
    '\u201d': '"',
    '\u2026': '...',
    '\xa0': ' ',
}.items():
    text = text.replace(old, new)
# Repair prior UTF-8-as-Latin1 mojibake if present.
text = (
    text.replace('\u00e2\u20ac\u201d', '-')
    .replace('\u00e2\u20ac\u2122', "'")
    .replace('\u00e2\u20ac\u0153', '"')
    .replace('\u00e2\u20ac\u009d', '"')
)
p.write_text(text, encoding='utf-8', newline='\n')
p.read_bytes().decode('utf-8')
print('styles.css rewritten as UTF-8')
