#!/usr/bin/env python3
# Builds mockup-v7/index.html (Velora v7 scroll-world landing). Copy: apps/web/messages/fa/landing*.json + mockup-v4.
import sys, json
sys.path.insert(0, '/workspace/work/velora-audit/tmp7')
from parts import LOGO, PRICING, FAQ, FOOT

def logo(i): return LOGO.replace('lg1', f'lgv{i}')

SECTIONS = [
  dict(id='unveil', label='ولورا', clip='dive1', ghost='VELORA', num='VELORA · TRADING JOURNAL & AI COACH',
       eyebrow='نسخهٔ بتای عمومی <bdi dir="ltr">v0.1</bdi>',
       title='فضای کار معاملاتی <span class="gold">هوشمند</span> شما',
       body='هر معامله را تحلیل کنید، ثبات خود را افزایش دهید و با هوش مصنوعی عادت‌های معاملاتی بهتری بسازید.',
       cta=dict(primary=dict(label='شروع رایگان', href='#pricing'), secondary=dict(label='کشف ولورا', href='#ch1'))),
  dict(id='ch1', label='۰۱ ثبت', clip='dive2', ghost='RECORD', num='CHAPTER 01 — RECORD',
       eyebrow='ثبت · ژورنال خودکار',
       title='هر معامله، <span class="gold">بی‌کم‌وکاست ثبت می‌شود</span>',
       body='حساب <bdi dir="ltr">MT4/MT5</bdi> را با رمز فقط‌خواندنی وصل کنید؛ تاریخچه تا <span class="num">12</span> ماه و معاملات جدید در چند ثانیه، بدون ورود دستی، وارد ژورنال می‌شوند.',
       stats=[('12', '', 'ماه تاریخچه'), ('3', '&lt;', 'ثانیه همگام‌سازی'), ('50', '&lt;', 'میلی‌ثانیه EA بومی')]),
  dict(id='ch2', label='۰۲ تحلیل', clip='dive3', ghost='ANALYZE', num='CHAPTER 02 — ANALYZE',
       eyebrow='تحلیل · داشبورد زنده',
       title='داشبوردی که <span class="gold">خودش حرف می‌زند</span>',
       body='منحنی سرمایه، توزیع <bdi dir="ltr">R-Multiple</bdi>، هیت‌مپ ساعات معاملاتی، فاکتور سود و ریسک — هر لایه در عمق خودش، همه در یک نگاه.',
       stats=[('68', '', 'نرخ برد', '%'), ('1.82', '', 'فاکتور سود'), ('82', '', 'انضباط معاملاتی', '%')],
       note='اعداد، دادهٔ نمونه‌اند.'),
  dict(id='ch3', label='۰۳ مربی', clip='dive4', ghost='MENTOR', num='CHAPTER 03 — AI COACH',
       eyebrow='مربی هوش مصنوعی',
       title='از مربی‌ای بپرسید که <span class="gold">معاملات شما را می‌فهمد</span>',
       body='تشخیص خودکار اورتریدینگ، معاملهٔ انتقامی و نقض قوانین؛ با توصیه‌های رفتاری شخصی‌سازی‌شده بر اساس <span class="num">50</span> معاملهٔ آخر شما.',
       tags=['آیا در حال معامله انتقامی هستم؟', 'مزیت معاملاتی من چیست؟', 'چرا این معامله را باختم؟']),
  dict(id='ch4', label='۰۴ امنیت', clip='dive5', ghost='VAULT', num='CHAPTER 04 — SECURITY',
       eyebrow='امنیت در سطح بانک',
       title='داده‌های شما، <span class="gold">پشت درِ گاوصندوق</span>',
       body='رمزهای سرمایه‌گذار با <bdi dir="ltr">AES-256-GCM</bdi> به‌صورت میدانی رمزنگاری می‌شوند و هرگز به‌صورت متن ساده ذخیره نمی‌شوند. دسترسی فقط‌خواندنی است؛ ولورا امکان معامله یا برداشت ندارد.',
       tags=['<bdi dir="ltr">AES-256-GCM</bdi>', 'امضای <bdi dir="ltr">HMAC</bdi>', '<bdi dir="ltr">JWT + RBAC</bdi>']),
  dict(id='ch5', label='۰۵ رشد', clip='dive6', ghost='GROWTH', num='CHAPTER 05 — GROWTH',
       eyebrow='تحلیل کنید. بهبود دهید. رشد کنید.',
       title='آماده‌اید تبدیل شوید به یک <span class="gold">معامله‌گر بهتر</span>؟',
       body='سه گام ساده: اتصال حساب، همگام‌سازی خودکار، تحلیل و رشد. طرح رایگان برای همیشه — بدون نیاز به کارت بانکی.',
       stats=[('0', '$', 'برای شروع'), ('14', '', 'روز آزمایش Pro'), ('100', '&lt;', 'میلی‌ثانیه تحلیل')],
       cta=dict(primary=dict(label='شروع رایگان', href='#pricing'), secondary=dict(label='مشاهدهٔ تعرفه‌ها', href='#pricing'))),
]

def stat_html(st):
    out = '<span class="stats">'
    for t in st:
        val, pre, lab = t[0], t[1], t[2]; suf = t[3] if len(t) > 3 else ''
        dec = len(val.split('.')[1]) if '.' in val else 0
        out += (f'<span class="stat"><b dir="ltr"><i>{pre}</i><span class="num" data-count="{val}" data-dec="{dec}">0</span><i>{suf}</i></b>'
                f'<em>{lab}</em></span>')
    return out + '</span>'

cfg_sections = []
for i, s in enumerate(SECTIONS):
    body = s['body']
    extra = (stat_html(s['stats']) if s.get('stats') else '') + (f'<p class="note">{s["note"]}</p>' if s.get('note') else '')
    cfg_sections.append(dict(
        id=s['id'], label=s['label'], num=s['num'],
        still=f'assets/img/poster{i+1}.webp',
        clip=f'assets/vid/{s["clip"]}.mp4', clipMobile=f'assets/vid/{s["clip"]}-m.mp4',
        accent='#e8c45a', eyebrow=s['eyebrow'], title=s['title'], body=body, extra=extra,
        tags=s.get('tags', []), **({'cta': s['cta']} if s.get('cta') else {}),
        scroll=(2.2 if i == 0 else 1.45), linger=(0.25 if i == 0 else 0.4)))
CONN = [f'assets/vid/conn{i}.mp4' for i in range(1, 6)]
CONN_M = [f'assets/vid/conn{i}-m.mp4' for i in range(1, 6)]
GHOSTS = [s['ghost'] for s in SECTIONS]
# eyebrow is escaped by the engine (esc) — keep it plain text there; bdi only in title/body/tags
for c in cfg_sections:
    c['eyebrow'] = c['eyebrow'].replace('<bdi dir="ltr">', '').replace('</bdi>', '')

NAV = ''.join(f'<a href="#{s["id"]}" data-jump="{i}">{s["label"].split(" ",1)[-1]}</a>' for i, s in enumerate(SECTIONS) if i) + '<a href="#pricing">تعرفه‌ها</a>'

html = f'''<!doctype html>
<html lang="fa-IR-u-nu-latn" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>VELORA | ژورنال معاملاتی و مربی هوش مصنوعی</title>
<meta name="description" content="VELORA یک ژورنال معاملاتی هوشمند برای ثبت، تحلیل و بهبود معاملات فارکس، کریپتو و بازارهای مالی است؛ همراه با مربی هوش مصنوعی، مدیریت ریسک و اتصال MT4 و MT5.">
<meta name="theme-color" content="#04050a">
<link rel="preload" as="image" href="assets/img/poster1.webp">
<link rel="stylesheet" href="assets/css/fonts.css">
<link rel="stylesheet" href="assets/css/style.css">
<link rel="stylesheet" href="assets/css/v7.css">
</head>
<body class="is-loading">
<a class="skip" href="#pricing">رفتن به تعرفه‌ها</a>

<div class="loader" id="loader" aria-hidden="true">
  <div class="loader__in">
    <div class="loader__mark">{logo(0)}</div>
    <div class="loader__count" dir="ltr"><span id="loaderNum">0</span></div>
    <div class="loader__bar"><i id="loaderBar"></i></div>
    <p class="loader__cap">در حال آماده‌سازی فیلم ولورا</p>
    <p class="micro micro--loader" dir="ltr">LOADING CINEMATIC</p>
  </div>
</div>

<div class="haze" aria-hidden="true"><i></i><i></i></div>
<div class="grain" aria-hidden="true"></div>
<div class="ghosts" aria-hidden="true">{''.join(f'<span>{g}</span>' for g in GHOSTS)}</div>
<div class="progress" aria-hidden="true"><i id="progress"></i></div>
<div class="scrollmeter" aria-hidden="true" dir="ltr"><span class="scrollmeter__cue">SCROLL <b>↓</b></span><span class="scrollmeter__rule"></span><span class="scrollmeter__pct" id="pct">00%</span></div>

<header class="hdr" id="hdr">
  <div class="hdr__in">
    <a class="logo" href="#unveil" data-jump="0" aria-label="VELORA — صفحهٔ اصلی">{logo(1)}<span class="logo__txt" dir="ltr">VELORA</span></a>
    <nav class="nav" aria-label="ناوبری اصلی">{NAV}</nav>
    <div class="hdr__act">
      <a class="lang" href="#" lang="en" dir="ltr" aria-label="English">EN</a>
      <a class="hdr__login" href="#">ورود</a>
      <a class="btn btn--gold btn--sm" href="#pricing">شروع رایگان</a>
    </div>
  </div>
</header>

<main id="main">
  <div id="world"></div>
  <div class="after" id="after">
{PRICING}
{FAQ}
<section class="st st--cta2" id="cta">
  <div class="copy copy--center">
    <p class="micro" dir="ltr">START TODAY · FREE FOREVER PLAN</p>
    <h2 class="h2 h2--xl">آماده‌اید تبدیل شوید به یک <span class="gold">معامله‌گر بهتر</span>؟</h2>
    <p class="lead">تحلیل کنید. بهبود دهید. هوشمندانه‌تر معامله کنید.</p>
    <div class="ctas ctas--center"><a class="btn btn--gold btn--lg" href="#pricing">شروع رایگان</a><a class="btn btn--ghost btn--lg" href="#ch2" data-jump="2">مشاهده داشبورد</a></div>
    <p class="fine">بدون نیاز به کارت بانکی • طرح رایگان همیشگی</p>
  </div>
</section>
{FOOT.replace('lg3','lgv3')}
  </div>
</main>

<script src="assets/js/scrub-engine.js"></script>
<script>
window.VELORA_CFG = {json.dumps(dict(sections=cfg_sections, connectors=CONN, connectorsMobile=CONN_M), ensure_ascii=False)};
</script>
<script src="assets/js/app.js"></script>
</body>
</html>
'''
open('/workspace/work/velora-audit/mockup-v7/index.html', 'w').write(html)
print('ok', len(html))
