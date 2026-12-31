# Turns the finished pictures in pictures-out into the small web versions the site uses. Needs Pillow.
# From the repository root: python3 tools/solutions-pictures/to-webp.py
import os
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SRC, OUT = os.path.join(ROOT, 'pictures-out'), os.path.join(ROOT, 'site', 'assets', 'solutions')
for file in sorted(f for f in os.listdir(SRC) if f.endswith('.png')):
    name, im = file[:-4], Image.open(os.path.join(SRC, file)).convert('RGB')
    widths = [1800, 1000] if name == 'site' else [240] if name.startswith('mini-') else [1200, 720]
    for w in widths:
        out = os.path.join(OUT, name + ('' if len(widths) == 1 else '-%d' % w) + '.webp')
        im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(out, 'WEBP', quality=86 if name == 'site' else 84, method=6)
        print(os.path.relpath(out, ROOT), round(os.path.getsize(out) / 1024), 'KB')
