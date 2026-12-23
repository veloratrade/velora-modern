import sys, os, io
from PIL import Image, ImageDraw, ImageFont
S = '/workspace/work/vl/shots/luxe/'
OUT = sys.argv[1]
cols = [('before', 'Before · 54c78d0 (round 3)'), (sys.argv[2], 'Luxe A · champagne'), (sys.argv[3], 'Luxe B · platinum')]
jobs = [('fa-hero', 'compare-hero-fa.jpg', .75), ('fa-overview', 'compare-overview.jpg', .75), ('fa-pricing', 'compare-pricing.jpg', .75),
        ('en-hero', 'compare-en-hero.jpg', .75), ('phone-hero', 'compare-phone.jpg', 1.0)]
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: font = ImageFont.load_default()
os.makedirs(OUT, exist_ok=True)
for shot, name, sc in jobs:
    ims = [Image.open(f'{S}{d}/{shot}.png').convert('RGB') for d, _ in cols]
    w, h = int(ims[0].width * sc), int(ims[0].height * sc)
    gap, top = 12, 40
    can = Image.new('RGB', (3 * w + 4 * gap, h + top + gap), (14, 13, 12))
    dr = ImageDraw.Draw(can)
    for i, (im, (_, label)) in enumerate(zip(ims, cols)):
        x = gap + i * (w + gap)
        can.paste(im.resize((w, h), Image.LANCZOS), (x, top))
        dr.text((x, 10), label, fill=(225, 220, 210), font=font)
    for q in range(92, 40, -3):
        b = io.BytesIO(); can.save(b, 'JPEG', quality=q, optimize=True, progressive=True)
        if b.tell() <= 400 * 1024: break
    open(os.path.join(OUT, name), 'wb').write(b.getvalue())
    print(name, can.size, q, b.tell() // 1024, 'KB')
