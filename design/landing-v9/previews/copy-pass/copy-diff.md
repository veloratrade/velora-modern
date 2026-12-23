# Landing copy pass: fa string changes (old → new)

299 strings changed or added.

Branch `design/landing-copy-pass` from `54c78d0` (tag landing-pro-r3). Every Persian string that changed on the landing page, grouped by section. "—" in the old column means a new key. en was updated to match in meaning (see `apps/web/messages/en/`).

Old values of keys that previously lived only in `common.json` are shown from there; landing overrides live in `landing.json`, so other pages are not affected.

## Header / nav

| key | old | new |
|---|---|---|
| `landing.nav.coach` | — | مربی |
| `common.get.started.2ad8d1a6` | شروع کنید | شروع رایگان |

## Hero

| key | old | new |
|---|---|---|
| `common.public.beta.v0.1.f1015bae` | نسخه بتای عمومی — v0.1 | نسخهٔ بتای عمومی · v0.1 |
| `common.ai.trading.workspace.de423505` | فضای کار معاملاتی هوشمند | ژورنال معاملاتی‌ای |
| `common.your.815d8a2a` | شما | که خودش پر می‌شود |
| `common.analyze.every.trade.improve.your.consistency.and.5de0df83` | هر معامله را تحلیل کنید، ثبات خود را افزایش دهید و با هوش مصنوعی عادت‌های معاملاتی بهتری بسازید. | معاملات MT4/MT5 شما خودکار ثبت می‌شوند و VELORA نشان می‌دهد سود کجا از دست می‌رود: خروج پیش از هدف، حجم بیش از برنامه، معامله‌ای که بعد از ضرر گرفته شد. |
| `common.analyze.every.trade.build.consistency.and.better.817d75c5` | تحلیل هر معامله، ثبات بیشتر و عادت‌های بهتر معاملاتی — با هوش مصنوعی | اتصال فقط با رمز سرمایه‌گذار؛ VELORA نمی‌تواند معامله یا برداشت کند. |
| `common.view.dashboard.781b2033` | مشاهده داشبورد | دیدن داشبورد نمونه |
| `common.live.auto.sync.3s.c3177737` | همگام‌سازی زنده در کمتر از 3 ثانیه | همگام‌سازی خودکار MT4/MT5 |
| `common.analytics.100ms.359429a3` | تحلیل در کمتر از 100 میلی‌ثانیه | دسترسی فقط‌خواندنی |
| `common.ai.score.373b21a0` | امتیاز هوش مصنوعی | امتیاز عملکرد |
| `common.patience.discipline.05ecb0c8` | ✓ صبر و انضباط | صبر و انضباط |
| `common.warning.early.exit.6f7f197a` | ⚠ هشدار: خروج زودهنگام | خروج پیش از هدف |
| `common.plan.compliance.24005864` | ✓ رعایت پلن | طبق برنامه |
| `common.dominant.setup.fvg.939c5654` | سِت‌آپ غالب: FVG | سِت‌آپ اصلی: FVG |
| `landing.story.tag.early` | — | خروج زود |
| `common.based.on.142.trades.ca4ec35e` | بر اساس 142 معامله | از 142 معامله |
| `common.active.mt5.connection.38cf5aa6` | اتصال فعال به MT5 | حساب MT5 متصل است |
| `common.mt5.1234567.auto.sync.active.34af4111` | MT5 #1234567 • همگام‌سازی خودکار فعال | MT5 #1234567 · همگام‌سازی خودکار فعال |
| `common.xauusd.buy.99fd3f2e` | XAUUSD — خرید | XAUUSD · خرید |
| `common.eurusd.sell.e06773a4` | EURUSD — فروش | EURUSD · فروش |
| `common.gbpjpy.buy.dc98793b` | GBPJPY — خرید | GBPJPY · خرید |
| `common.us30.sell.61d269c4` | US30 — فروش | US30 · فروش |
| `common.patience.a0ecfb88` | صبر ✓ | صبر |
| `common.discipline.598e4e4b` | انضباط ✓ | انضباط |
| `common.revenge.15fd530d` | انتقام ✗ | انتقامی |
| `common.overtrade.f8769d69` | اورترید ⚠ | اورترید |
| `common.low.risk.3ff4bd70` | ریسک پایین ✓ | ریسک پایین |

## Stats (each speed stated once, with its scope)

| key | old | new |
|---|---|---|
| `common.live.webhook.sync.latency.1480fdd2` | تأخیر همگام‌سازی زندهٔ وبهوک | تا معاملهٔ بسته‌شده در ژورنال بنشیند (همگام‌سازی ابری) |
| `common.native.mt4.mt5.ea.latency.1ab1c8b1` | تأخیر EA بومی MT4/MT5 | با EA اختصاصی VELORA، از نسخهٔ v2.0 |
| `landing.stats.fields` | — | فیلد برای اتصال حساب، بدون ورود دستی |
| `common.auto.sync.history.depth.337bf54e` | تاریخچهٔ همگام‌سازی خودکار | تاریخچه که هنگام اتصال وارد می‌شود |
| `common.field.level.broker.data.encryption.c5e635ee` | رمزنگاری میدانی داده‌های بروکر | برای رمز سرمایه‌گذار و اطلاعات بروکر |

## Story / product tour

| key | old | new |
|---|---|---|
| `common.dashboard.preview.bede2f09` | پیش‌نمایش داشبورد | یک هفتهٔ نمونه |
| `common.dashboard.that.a030071e` | داشبوردی که | یک هفته از ژورنال |
| `common.speaks.for.itself.d5b38095` | خودش حرف می‌زند | یک معامله‌گر نمونه |
| `common.not.just.a.chart.ai.score.risk.77fa217e` | نه فقط یک نمودار — امتیاز هوش مصنوعی، سطح ریسک، ثبات عملکرد، فاکتور سود، روان‌شناسی معاملاتی و گاهشمار کامل ژورنال، همه در یک نگاه. | معامله‌گر نمونهٔ ما در یک هفته سه بار پیش از رسیدن به هدف از معاملهٔ سودده بیرون آمد. VELORA همین الگو را پیدا کرد و هفتهٔ بعد، خروج‌ها دیرتر و سودها بزرگ‌تر شد. همهٔ اعداد این بخش دادهٔ نمونه‌اند. |
| `landing.tour.ch1.label` | ثبت | دوشنبه |
| `landing.tour.ch2.label` | تحلیل | جمعه |
| `landing.tour.ch3.label` | مربی هوش مصنوعی | مربی |
| `landing.tour.ch5.label` | رشد | هفتهٔ بعد |
| `landing.story.ch1.title` | — | دوشنبه ساعت 09:42؛ معامله خودش ثبت شد. |
| `landing.story.ch1.body` | — | خرید XAUUSD با 235 دلار سود بسته شد و چند ثانیه بعد در ژورنال بود، با ساعت، حجم و سِت‌آپ. برای اتصال حساب فقط سرور، شمارهٔ حساب و رمز سرمایه‌گذار لازم است. |
| `landing.story.ch2.title` | — | جمعه: هفته سودده بود، اما کمتر از برنامه. |
| `landing.story.ch2.body` | — | از پنج معامله، چهار سودده بود. ولی میانگین خروج 0.8R بود، در حالی که هدف 1.5R بود. منحنی سرمایه و فاکتور سود همین فاصله را نشان می‌دهند. |
| `landing.story.ch3.title` | — | مربی الگو را نام برد. |
| `landing.story.ch3.body` | — | در سه معاملهٔ آخر، خروج پیش از هدف تکرار شده بود. پیشنهاد مربی یک جمله بود: تا حد سود بمانید، مگر قانونی نقض شود یا ساختار بازار عوض شود. |
| `landing.story.ch4.title` | — | دسترسی فقط‌خواندنی، رمز رمزنگاری‌شده. |
| `landing.story.ch4.body` | — | VELORA با رمز سرمایه‌گذار وصل می‌شود و نمی‌تواند معامله یا برداشت کند. این رمز با AES-256-GCM رمزنگاری می‌شود، هرگز به‌صورت متن ساده ذخیره نمی‌شود و هر وقت بخواهید دسترسی را قطع می‌کنید. |
| `landing.story.ch5.title` | — | هفتهٔ بعد: همان سِت‌آپ‌ها، خروج دیرتر. |
| `landing.story.ch5.body` | — | معامله‌گر نمونه دو بار تا هدف ماند و میانگین خروج به 1.3R رسید. نمودار ماهانه روند را نشان می‌دهد، نه یک معاملهٔ خوش‌شانس. هفتهٔ خودتان را رایگان شروع کنید. |
| `landing.tour.ch5.body` | سود خالص هر ماه نرمال می‌شود تا روند واقعی شما دیده شود، نه یک معاملهٔ خوش‌شانس. رایگان شروع کنید و هر وقت آماده بودید ارتقا دهید. | سود خالص هر ماه یکسان‌سازی می‌شود تا روند واقعی شما دیده شود، نه یک معاملهٔ خوش‌شانس. |
| `landing.tour.aria` | تور سه‌بعدی محصول | تور محصول: یک هفتهٔ نمونه |
| `landing.tour.thread.coach` | مرور معامله | معاملهٔ بررسی‌شده |
| `common.aug.7.2026.mt5.account.1234567.profile.3dfdbee3` | 16 مرداد 1405 • حساب MT5 #1234567 • پروفایل: تأییدشده ✓ | دوشنبه 16 شهریور 1405 · حساب MT5 #1234567 |
| `common.today.5.trades.fa686ee7` | امروز • 5 معامله | دوشنبه · 5 معامله |
| `common.win.rate.68.avg.r.1.4r.2e29c081` | • Win Rate 68٪ • میانگین R: 1.4R • دراودان: 4.2٪ | · Win Rate 68٪ · میانگین 1.4R · افت سرمایه 4.2٪ |
| `common.gross.profit.to.gross.loss.ratio.f9b8222e` | نسبت سود ناخالص به ضرر ناخالص | سود ناخالص تقسیم بر ضرر ناخالص |
| `common.ai.coach.4d4ff617` | مربی AI: | مربی: |
| `common.in.the.last.3.trades.early.profit.3df14bce` | در 3 معاملهٔ آخر، خروج زودهنگام از سود (میانگین 0.8R از 1.5R هدف) تکرار شده است. پیشنهاد: فقط پس از رسیدن به حد TP ببندید. | در سه معاملهٔ آخر پیش از هدف بستید؛ میانگین خروج 0.8R در برابر هدف 1.5R. تا حد سود بمانید، مگر قانونی نقض شود. |
| `common.based.on.last.50.trades.10af7ce2` | بر اساس 50 معاملهٔ آخر | از 50 معاملهٔ آخر |
| `common.destructive.behavior.overtrading.5f917d7a` | رفتار مخرب (اورتریدینگ) | اورترید |
| `common.plan.compliance.trading.fb7b17b6` | رعایت پلن معاملاتی | رعایت برنامهٔ معاملاتی |
| `common.29.mo.28176e72` | 29$ / ماهانه | 29 دلار در ماه |
| `common.last.12.months.net.p.l.per.c8dec9f5` | 12 ماه اخیر — سود خالص هر ماه (نرمال‌شده) | 12 ماه اخیر · سود خالص هر ماه، یکسان‌سازی‌شده |
| `common.ui.preview.combination.of.roadmap.features.v0.74d24e51` | پیش‌نمایش رابط کاربری — ترکیبی از قابلیت‌های نقشهٔ راه v0.5 تا v1.5 (AI Score، روان‌شناسی، ریسک، ثبات و فاکتور سود) | همهٔ اعداد و معاملات این بخش دادهٔ نمونه‌اند. |
| `landing.chart.m01` | — | مهر |
| `landing.chart.m04` | — | دی |
| `landing.chart.m07` | — | فروردین |
| `landing.chart.m10` | — | تیر |
| `landing.chart.q1` | — | پاییز 1404 |
| `landing.chart.q3` | — | بهار 1405 |
| `common.jan.69521087` | فرو | دی |
| `common.may.6707a986` | مرد | اردیبهشت |
| `common.aug.6aaa9b54` | آبا | مرداد |
| `common.bahman.4f6f50e7` | بهم | بهمن |

## ?

| key | old | new |
|---|---|---|
| `landing.chart.m02` | — | آبان |
| `landing.chart.m03` | — | آذر |
| `landing.chart.m05` | — | بهمن |
| `landing.chart.m06` | — | اسفند |
| `landing.chart.m08` | — | اردیبهشت |
| `landing.chart.m09` | — | خرداد |
| `landing.chart.m11` | — | مرداد |
| `landing.chart.m12` | — | شهریور |
| `landing.chart.q2` | — | زمستان 1404 |
| `landing.chart.q4` | — | تابستان 1405 |
| `common.and.8a0773bd` | ارد | بهمن |
| `common.mar.a533e228` | خرد | اسفند |
| `common.jun.8b1282ff` | شهر | خرداد |
| `common.jul.e299bc1e` | مهر | تیر |
| `common.sep.5686f02b` | آذر | شهریور |
| `common.oct.9a62ad1b` | دی | مهر |
| `common.esfand.7c1bdb0e` | اسف | اسفند |

## Features

| key | old | new |
|---|---|---|
| `common.key.features.a66e75bd` | ویژگی‌های کلیدی | قابلیت‌ها |
| `common.everything.a.professional.trader.needs.to.a8e777a3` | هر چیزی که یک تریدر حرفه‌ای برای | از ثبت معامله |
| `common.record.analyze.improve.650eb036` | ثبت، تحلیل و بهبود | تا اصلاح عادت، |
| `common.trades.7fcbb7ee` | معاملات نیاز دارد | در یک ژورنال |
| `common.from.automatic.cloud.sync.to.ai.trading.a6f4bfea` | از همگام‌سازی خودکار ابری تا مربی هوش مصنوعی و ابزارهای پراپ فرم — VELORA در 8 نسخهٔ متوالی ساخته می‌شود تا به سیستم‌عامل معاملاتی شما تبدیل شود. | روی هر کارت نسخه‌ای آمده که آن قابلیت در آن عرضه می‌شود. VELORA الان در بتای عمومی v0.1 است؛ نقشهٔ راه پایین صفحه نشان می‌دهد چه چیزی آماده است و چه چیزی در راه. |
| `common.automatic.cloud.sync.b095c6b5` | همگام‌سازی خودکار ابری | همگام‌سازی خودکار |
| `common.with.metaapi.no.manual.entry.needed.up.d0edad3e` | با MetaApi، بدون هیچ ورودی دستی، تاریخچهٔ معاملات تا 12 ماه و رویدادهای زندهٔ MT4/MT5 به‌صورت خودکار وارد ژورنال شما می‌شوند. | از طریق MetaApi، تا 12 ماه تاریخچه و هر معاملهٔ جدید MT4/MT5 بدون ورود دستی در ژورنال ثبت می‌شود. |
| `common.advanced.analytics.engine.8c97cc5f` | موتور تحلیلی پیشرفته | تحلیل عملکرد |
| `common.equity.curve.r.multiple.distribution.profitable.hours.4db53dbe` | منحنی سرمایه، توزیع R-Multiple، هیت‌مپ سوددهی ساعات معاملاتی و برچسب‌گذاری سِت‌آپ‌ها و اشتباهات — همه با رندر زیر 100 میلی‌ثانیه. | منحنی سرمایه، توزیع R، ساعت‌های سودده و برچسب سِت‌آپ و اشتباه روی هر معامله. |
| `common.automatic.detection.of.overtrading.revenge.trading.and.58477b24` | تشخیص خودکار اورتریدینگ، انتقام‌جویی و نقض قوانین معاملاتی؛ با توصیه‌های رفتاری شخصی‌سازی‌شده بر اساس 50 معاملهٔ آخر شما. | اورترید، معاملهٔ انتقامی و زیر پا گذاشتن قوانین خودتان را تشخیص می‌دهد و از 50 معاملهٔ آخر، یک پیشنهاد مشخص بیرون می‌کشد. |
| `common.multi.account.portfolio.prop.2639a1d4` | پورتفولیو چندحسابی و پراپ | چند حساب و پراپ‌فرم |
| `common.account.grouping.automatic.currency.normalization.at.daily.121ef052` | گروه‌بندی حساب‌ها، نرمال‌سازی خودکار ارز با نرخ روزانه و مانیتور لحظه‌ای دراودان روزانه/کل پراپ فرم با هشدار فوری. | حساب‌ها را گروه‌بندی کنید؛ ارزها با نرخ روزانه یکسان می‌شوند و افت سرمایهٔ روزانه و کل پراپ‌فرم را لحظه‌ای می‌بینید. |
| `common.native.mt4.mt5.ea.4d834f94` | EA بومی MT4/MT5 | EA اختصاصی MT4/MT5 |
| `common.direct.encrypted.sync.with.velora.dedicated.expert.9ccfa0db` | همگام‌سازی مستقیم و رمزنگاری‌شده با Expert Advisor اختصاصی VELORA؛ زیر 50 میلی‌ثانیه و بدون هیچ هزینهٔ شخص ثالث. | اتصال مستقیم و رمزنگاری‌شده از داخل متاتریدر، بدون سرویس واسط. |
| `common.native.ios.and.android.app.with.real.f93e495a` | اپلیکیشن بومی iOS و اندروید با اعلان لحظه‌ای بسته‌شدن معاملات، برچسب‌گذاری یک‌لمسی و دریافت بینش روزانهٔ مربی هوش مصنوعی. | iOS و اندروید: اعلان بسته‌شدن معامله، برچسب‌گذاری با یک لمس و خلاصهٔ روزانهٔ مربی. |

## Coach

| key | old | new |
|---|---|---|
| `common.ai.features.81a96372` | قابلیت‌های هوش مصنوعی | مربی معاملاتی |
| `common.understands.your.trades.84daeabc` | معاملات شما را می‌فهمد | معاملات شما را می‌شناسد |
| `common.velora.ai.is.trained.on.your.live.2cb5880e` | VELORA AI روی ژورنال زنده‌ی شما آموزش دیده است — بپرسید، تحلیل کنید، بهتر شوید. این فقط یک چت‌بات نیست؛ درک عمیق از رفتار معاملاتی شماست. | مربی VELORA پاسخ را از ژورنال خود شما می‌گیرد: معاملات، برچسب‌ها و قوانینی که خودتان نوشته‌اید. بپرسید چرا یک معامله را باختید یا بهترین ساعت معاملاتی‌تان کدام است. |
| `common.velora.ai.b52f5388` | هوش مصنوعی VELORA | مربی VELORA |
| `common.trained.on.your.live.journal.50.trades.ae8c9080` | آموزش‌دیده با ژورنال زنده شما • 50 معامله تحلیل‌شده | از ژورنال شما · 50 معاملهٔ اخیر |
| `common.analyzing.168d27d1` | در حال تحلیل… | در حال بررسی… |
| `common.hi.i.m.your.trading.co.pilot.7c04af05` | سلام — من دستیار معامله‌گری شما هستم. هر پرسشی درباره عملکرد، روان‌شناسی یا یک معامله مشخص دارید بپرسید. | سلام. هر سؤالی دربارهٔ عملکرد، روان‌شناسی معامله یا یک معاملهٔ مشخص دارید، بپرسید. |
| `common.why.did.i.lose.this.trade.f2cb9c84` | 💡 چرا این معامله را باختم؟ | چرا این معامله را باختم؟ |
| `common.am.i.revenge.trading.bed94410` | ⚠️ آیا در حال معامله انتقامی هستم؟ | معاملهٔ انتقامی کرده‌ام؟ |
| `common.what.is.my.edge.132e94a8` | 📈 مزیت معاملاتی من چیست؟ | مزیت معاملاتی من چیست؟ |
| `common.should.i.take.this.setup.f0e6cd06` | 🎯 آیا این ستاپ را بگیرم؟ | این سِت‌آپ را بگیرم؟ |
| `landing.ai.answer.default` | {tradeCount} معامله اخیر شما را تحلیل کردم. ⏎ نرخ برد {winRate68} · ضریب سود {profitFactor} · بیشترین افت سرمایه {maxDrawdown}. ⏎ نقطه‌ضعف اصلی خروج زودهنگام است؛ میانگین خروج شما {averageExitR}R در برابر هدف {targetR}R است. ⏎ درباره یک معامله مشخص یا الگویی که می‌خواهید بهبود دهید سؤال کنید. | {tradeCount} معاملهٔ اخیرتان را بررسی کردم. ⏎ نرخ برد {winRate68} · فاکتور سود {profitFactor} · بیشترین افت سرمایه {maxDrawdown}. ⏎ نقطه‌ضعف اصلی، خروج زودهنگام است: میانگین خروج شما {averageExitR}R در برابر هدف {targetR}R. ⏎ دربارهٔ یک معاملهٔ مشخص یا الگویی که می‌خواهید اصلاح کنید بپرسید. |
| `landing.ai.answer.edge` | برتری شما ستاپ FVG + شکست است: نرخ برد {winRate68} با میانگین {averageR18}R در {tradeCount} معامله اخیر. ⏎ سودآورترین بازه شما {windowStart} تا {windowEnd} UTC است. ⏎ روی این بازه تمرکز کنید؛ {outsideLossRate} از زیان‌ها مربوط به ورود هنگام خبر خارج از این بازه است. | مزیت شما سِت‌آپ FVG همراه با شکست است: نرخ برد {winRate68} با میانگین {averageR18}R در {tradeCount} معاملهٔ اخیر. ⏎ سودده‌ترین بازهٔ شما {windowStart} تا {windowEnd} UTC است. ⏎ روی همین بازه تمرکز کنید؛ {outsideLossRate} از زیان‌ها از ورود هنگام خبر و بیرون از این بازه آمده است. |
| `landing.ai.answer.lose` | حد ضرر شما داخل محدوده جمع‌آوری نقدینگی سشن لندن قرار داشت. ⏎ قیمت نقدینگی سمت خرید بالای سقف سشن را جمع کرد، حد ضرر را فعال کرد و سپس به هدف اصلی برگشت. ⏎ قرار دادن حد ضرر آن‌سوی محدوده جمع‌آوری نقدینگی، معامله را باز نگه می‌داشت. میزان اطمینان: {confidence87}. | حد ضرر شما داخل محدودهٔ جمع‌آوری نقدینگی سشن لندن بود. ⏎ قیمت نقدینگی بالای سقف سشن را جمع کرد، حد ضرر را زد و بعد به سمت هدف اصلی برگشت. ⏎ اگر حد ضرر آن‌سوی این محدوده بود، معامله باز می‌ماند. |
| `landing.ai.answer.revenge` | بله — پس از {lossCount} زیان پیاپی، افزایش {sizeMultiplier} برابری حجم را در فاصله {minutes} دقیقه تشخیص دادم. ⏎ این رفتار با الگوی معامله انتقامی و اطمینان {confidence94} مطابقت دارد. ⏎ پیشنهاد: {pauseHours} ساعت توقف کنید، ریسک را به {reducedRisk}R کاهش دهید و پیش از ورود بعدی حد ریسک روزانه را بررسی کنید. | بله. بعد از {lossCount} زیان پشت‌سرهم، در {minutes} دقیقه حجم را {sizeMultiplier} برابر کردید. این الگوی معاملهٔ انتقامی است. ⏎ پیشنهاد: {pauseHours} ساعت دست نگه دارید، ریسک هر معامله را به {reducedRisk}R برسانید و پیش از ورود بعدی سقف ریسک روزانه را چک کنید. |
| `landing.ai.answer.setup` | امتیاز ستاپ: {setupRating} از {ratingMaximum} ⏎ • هم‌راستایی FVG و جمع‌آوری نقدینگی ✓ ⏎ • نسبت ریسک به بازده 1 به {rewardRisk} ✓ ⏎ • احتمال برد تاریخی این ستاپ: {setupWinRate} ⏎ حجم موقعیت در محدوده ریسک روزانه شماست. با همان حجم برنامه‌ریزی‌شده وارد شوید. | امتیاز سِت‌آپ: {setupRating} از {ratingMaximum} ⏎ • FVG و جمع‌آوری نقدینگی هم‌جهت‌اند ⏎ • نسبت ریسک به بازده 1 به {rewardRisk} ⏎ • نرخ برد همین سِت‌آپ در سابقهٔ شما: {setupWinRate} ⏎ حجم در محدودهٔ ریسک روزانهٔ شماست؛ با همان حجم برنامه‌ریزی‌شده وارد شوید. |
| `landing.ai.intent.setup` | setup,ستاپ,بگیرم,بردارم | setup,ستاپ,سِت‌آپ,ست‌آپ,بگیرم,بردارم |
| `landing.ai.prompt.free.ask` | هر سؤالی دربارهٔ معاملاتت بپرس… | هر سؤالی دربارهٔ معاملاتتان بپرسید… |
| `landing.ai.prompt.reduce.drawdown` | برای کاهش Drawdown چه‌کار کنم؟ | برای کم کردن افت سرمایه چه کنم؟ |
| `pages.landing.ai.free_question.emphasis` | سؤال خودت | سؤال خودتان |
| `pages.landing.ai.free_question.suffix` | را دربارهٔ معاملاتت بپرس | را دربارهٔ معاملاتتان بپرسید |
| `pages.landing.ai.briefing.aria` | خلاصه هوش معاملاتی | خلاصهٔ هفتهٔ مربی |
| `pages.landing.ai.briefing.title` | AI TRADING BRIEFING | خلاصهٔ هفته |
| `pages.landing.ai.briefing.live` | LIVE ANALYSIS | دادهٔ نمونه |
| `pages.landing.ai.briefing.weekly_insight` | INSIGHT OF THE WEEK | نکتهٔ این هفته |
| `pages.landing.ai.briefing.insight` | در سه معاملهٔ اخیر، خروج پیش از رسیدن به هدف تکرار شده است. | در سه معاملهٔ اخیر، پیش از رسیدن به هدف خارج شده‌اید. |
| `pages.landing.ai.briefing.action` | تا رسیدن به حد TP، خروج را فقط با نقض قانون یا تغییر ساختار بازار انجام دهید. | تا حد سود بمانید؛ فقط وقتی خارج شوید که قانونی نقض شود یا ساختار بازار عوض شود. |
| `pages.landing.ai.briefing.related_trades` | مشاهده معاملات مرتبط | دیدن معاملات مرتبط |
| `common.revenge.trading.detected.94.af06be30` | معامله انتقامی شناسایی شد · 94٪ | معاملهٔ انتقامی بعد از سه زیان پیاپی |
| `common.best.session.09.00.12.00.utc.fbaec34a` | بهترین سشن 09:00 تا 12:00 UTC | بهترین بازه: 09:00 تا 12:00 UTC |
| `common.ai.coach.insights.7d40d9c3` | بینش‌های مربی هوش مصنوعی | نکتهٔ هفتگی |
| `common.automatic.detection.of.overtrading.revenge.trading.and.d7288577` | تشخیص خودکار اورتریدینگ، انتقام‌جویی و نقض قوانین؛ با بینش هفتگی شخصی‌سازی‌شده. | هر هفته یک الگو را نام می‌برد، مثل اورترید یا معاملهٔ انتقامی، و یک کار مشخص برای هفتهٔ بعد پیشنهاد می‌دهد. |
| `common.setup.evaluator.b332c97c` | ارزیابی‌کننده ستاپ | ارزیابی سِت‌آپ |
| `common.pre.entry.setup.scoring.with.ml.prediction.37a87d99` | امتیازدهی سِت‌آپ قبل از ورود با مدل پیش‌بینی ML بر اساس سوابق تاریخی شما. | پیش از ورود، سِت‌آپ را با سابقهٔ معاملات خودتان می‌سنجد و امتیاز می‌دهد. |
| `common.risk.alerts.0f4dc8fb` | هشدارهای ریسک | هشدار ریسک |
| `common.real.time.alerts.when.approaching.risk.limits.1a47798c` | هشدار لحظه‌ای در آستانه‌ی محدودیت‌های ریسک و قوانین دراودان پراپ فرم. | پیش از رسیدن به سقف ریسک خودتان یا قوانین افت سرمایهٔ پراپ‌فرم خبرتان می‌کند. |
| `common.voice.co.pilot.b6c5a084` | دستیار صوتی | مربی صوتی |
| `common.voice.coach.in.sync.with.trades.alerts.c265998e` | مربی صوتی هم‌زمان با معامله؛ در لحظه هشدار می‌دهد، در لحظه راهنمایی می‌کند. | هنگام معامله، با صدا هشدار و راهنمایی می‌دهد. |
| `common.interactive.demo.responses.are.simulated.based.on.74feb174` | نمونه‌ی تعاملی — پاسخ‌ها بر اساس قابلیت واقعی مربی هوش مصنوعی VELORA (v1.0 AI Coach) شبیه‌سازی شده‌اند. | این گفت‌وگو نمونه است و پاسخ‌ها از قبل نوشته شده‌اند. |

## How it works

| key | old | new |
|---|---|---|
| `common.how.it.works.25f1d99e` | نحوه کار | شروع کار |
| `common.3.simple.steps.dd0fce6f` | 3 گام ساده | سه گام |
| `common.connect.your.mt4.mt5.account.via.metaapi.6af85f6c` | حساب MT4/MT5 خود را از طریق MetaApi یا EA بومی وصل کنید — فقط با سرور، شمارهٔ حساب و رمز سرمایه‌گذار. | سرور، شمارهٔ حساب و رمز سرمایه‌گذار را وارد کنید. اتصال از طریق MetaApi است و فقط‌خواندنی. |
| `common.history.and.live.trades.are.recorded.automatically.18876623` | تاریخچه و معاملات زنده به‌صورت خودکار، امن و در لحظه ثبت می‌شوند. دیگر خبری از ورود دستی نیست. | تا 12 ماه تاریخچه وارد می‌شود و هر معاملهٔ جدید چند ثانیه بعد از بسته‌شدن در ژورنال است. |
| `common.analyze.grow.a5acd58b` | تحلیل و رشد | مرور و اصلاح |
| `common.the.analytics.engine.and.ai.trading.coach.bd36c8c7` | موتور تحلیلی و مربی هوش مصنوعی، عملکرد و رفتار شما را موشکافی می‌کنند و مسیر بهبود را نشان می‌دهند. | داشبورد نشان می‌دهد سود کجا از دست رفت و مربی پیشنهاد می‌دهد هفتهٔ بعد چه چیزی را عوض کنید. |
| `landing.how.connect.intro` | فقط سه اطلاعات ضروری را وارد می‌کنید؛ یک مسیر روشن، بدون انتخاب بین حالت‌های پیچیده و با دسترسی صرفاً خواندنی. | فقط سه اطلاعات لازم است. دسترسی فقط‌خواندنی است و VELORA نمی‌تواند معامله یا برداشت کند. |
| `landing.how.connect.card3.body` | رمز فقط‌خواندنی؛ VELORA امکان معامله یا برداشت ندارد. | رمز فقط‌خواندنی؛ VELORA نمی‌تواند معامله یا برداشت کند. |
| `landing.how.connect.line` | نام سرور را نمی‌دانید؟ ابزار کمکیِ پیدا کردن سرور در همان فرم در دسترس است. | نام سرور را نمی‌دانید؟ در همان فرم می‌توانید آن را پیدا کنید. |
| `landing.how.sync.intro` | بعد از اتصال، تاریخچه و معاملات جدید شما در یک جریان امن و شفاف وارد ژورنال می‌شوند. | بعد از اتصال، تاریخچه و معاملات جدید شما خودکار وارد ژورنال می‌شوند. |
| `landing.how.sync.card1.body` | معاملات جدید در چند ثانیه ثبت می‌شوند. | معاملات جدید چند ثانیه بعد از بسته‌شدن ثبت می‌شوند. |
| `landing.how.grow.intro` | داشبورد VELORA فقط نتیجه را نشان نمی‌دهد؛ الگوهای رفتاری و نقاط قابل‌بهبود را قابل‌اقدام می‌کند. | داشبورد VELORA الگوهای رفتاری را کنار نتیجه می‌گذارد تا بدانید قدم بعدی چیست. |
| `landing.how.grow.stat1.label` | Win Rate | نرخ برد |
| `landing.how.grow.stat2.label` | Profit Factor | فاکتور سود |
| `landing.how.grow.stat3.label` | Risk Score | امتیاز ریسک |
| `landing.how.grow.stat4.label` | Discipline | انضباط |
| `landing.how.grow.insight` | خروج زودهنگام از معاملات سودده، الگوی تکرارشونده این هفته بوده است. قبل از خروج، نسبت R هدف را دوباره بررسی کنید. | این هفته خروج زودهنگام از معاملات سودده تکرار شده است. پیش از بستن، هدف R را دوباره نگاه کنید. |
| `landing.how.grow.primary` | مشاهده داشبورد نمونه | دیدن داشبورد نمونه |

## Product gallery / screenshots

| key | old | new |
|---|---|---|
| `common.screenshots.17ef6055` | تصاویر محیط | محصول |
| `common.a.look.at.the.684c968d` | نگاهی به | نگاهی به محصول، |
| `common.real.product.0fad3ec6` | محصول واقعی | نسخه به نسخه |
| `common.from.data.engine.to.mobile.app.each.e617dddb` | از موتور داده تا اپلیکیشن موبایل — هر نسخه، یک گام به سیستم‌عامل معاملاتی شما نزدیک‌تر. | از هستهٔ داده که امروز کار می‌کند تا اپ موبایل که در راه است. برچسب هر تصویر نسخه‌ای است که در آن عرضه می‌شود. |
| `common.v1.0.ai.coach.adc75683` | v1.0 • مربی هوش مصنوعی | v1.0 · مربی |
| `common.v1.5.portfolio.90f84c9f` | v1.5 • پورتفولیو | v1.5 · پورتفولیو |
| `common.v2.0.mobile.87e90d62` | v2.0 • موبایل | v2.0 · موبایل |
| `common.v0.1.engine.90dcc237` | v0.1 • موتور | v0.1 · هستهٔ داده |
| `common.trading.behavior.analysis.overtrading.and.revenge.trading.8e75a818` | تحلیل رفتار معاملاتی، تشخیص اورتریدینگ و انتقام‌جویی با بینش هفتگی شخصی. | اورترید و معاملهٔ انتقامی را تشخیص می‌دهد و هر هفته یک نکتهٔ مشخص می‌دهد. |
| `common.portfolio.prop.firm.3dac6241` | پورتفولیو و پراپ فرم | پورتفولیو و پراپ‌فرم |
| `common.multi.account.aggregation.currency.normalization.and.real.976ab0ac` | تجمیع چندحسابه، نرمال‌سازی ارز و مانیتور لحظه‌ای دراودان پراپ. | همهٔ حساب‌ها در یک نما، ارزها یکسان‌سازی‌شده و افت سرمایهٔ پراپ زیر نظر. |
| `common.ios.and.android.with.real.time.trade.c876d8dd` | iOS و اندروید با اعلان لحظه‌ای بسته‌شدن معامله و برچسب‌گذاری یک‌لمسی. | iOS و اندروید، با اعلان بسته‌شدن معامله و برچسب‌گذاری با یک لمس. |
| `common.data.engine.sync.433f15a0` | موتور داده و همگام‌سازی | هستهٔ داده و همگام‌سازی |
| `common.mt4.mt5.live.sync.with.aes.256.3a084a9d` | همگام‌سازی زنده‌ی MT4/MT5 با رمزنگاری میدانی AES-256-GCM. | همگام‌سازی MT4/MT5 با رمزنگاری AES-256-GCM. |
| `pages.landing.velora.ai.coach.513e5dc6` | مربی هوش مصنوعی VELORA | مربی معاملاتی VELORA |
| `landing.gallery.tab1` | AI Coach | مربی |
| `landing.gallery.tab2` | Portfolio | پورتفولیو |
| `landing.gallery.tab3` | Mobile | موبایل |
| `landing.gallery.tab4` | Data Engine | هستهٔ داده |
| `landing.gallery.overlay1` | تحلیل رفتار زنده | تحلیل رفتار |
| `landing.gallery.overlay3` | Insight در هر لحظه | نکته‌ها، همه‌جا |
| `landing.gallery.outcome1` | در سه معاملهٔ اخیر، خروج زودهنگام از سود تشخیص داده شد. | در سه معاملهٔ اخیر، خروج زودهنگام از سود پیدا شد. |
| `landing.gallery.outcome2` | Drawdown تمام حساب‌ها را هم‌زمان زیر نظر داشته باش. | افت سرمایهٔ همهٔ حساب‌ها را هم‌زمان زیر نظر بگیرید. |
| `landing.gallery.outcome3` | ثبت سریع و اعلان‌های ضروری، خارج از میز معامله. | ثبت سریع و هشدارهای ضروری، دور از میز معامله. |
| `landing.gallery.outcome4` | تاریخچه و معاملات جدید در یک جریان امن وارد ژورنال می‌شوند. | تاریخچه و معاملات جدید خودکار وارد ژورنال می‌شوند. |
| `landing.gallery.cta` | داشبورد خودت را بساز | داشبورد خودتان را بسازید |
| `landing.gallery.outcome.label` | نتیجهٔ کلیدی | نتیجه |

## Security (plain language; aes-256-gcm kept as the one technical detail)

| key | old | new |
|---|---|---|
| `landing.security.aes.title` | — | رمزنگاری AES-256-GCM |
| `landing.security.aes.body` | — | رمز سرمایه‌گذار و اطلاعات بروکر هرگز به‌صورت متن ساده ذخیره نمی‌شوند. |
| `landing.security.readonly.title` | — | فقط رمز سرمایه‌گذار |
| `landing.security.readonly.body` | — | دسترسی فقط‌خواندنی است؛ VELORA نمی‌تواند معامله یا برداشت کند. |
| `landing.security.revoke.title` | — | هر وقت بخواهید، قطع کنید |
| `landing.security.revoke.body` | — | اتصال را از تنظیمات قطع کنید یا رمز سرمایه‌گذار را در متاتریدر عوض کنید؛ دسترسی همان لحظه بسته می‌شود. |
| `landing.security.money.title` | — | سود و زیان دقیق |
| `landing.security.money.body` | — | مبالغ بدون خطای گرد کردن حساب می‌شوند تا آمار شما با صورت‌حساب بروکر یکی باشد. |
| `common.aes.256.gcm.field.level.encryption.cd06962b` | رمزنگاری میدانی AES-256-GCM | رمزنگاری AES-256-GCM |
| `common.investor.passwords.are.encrypted.at.the.field.1c78691d` | رمزهای سرمایه‌گذار با الگوریتم AES-256-GCM به‌صورت میدانی رمزنگاری می‌شوند و هرگز به‌صورت متن ساده ذخیره نمی‌شوند. تمام وبهوک‌ها با امضای HMAC تأیید می‌شوند و دسترسی‌ها با JWT دوگانه و کنترل نقش (RBAC) محافظت می‌شوند. | شما با رمز سرمایه‌گذار وصل می‌شوید که فقط‌خواندنی است؛ VELORA نمی‌تواند معامله یا برداشت کند. این رمز با AES-256-GCM رمزنگاری می‌شود و هرگز به‌صورت متن ساده ذخیره نمی‌شود. هر وقت بخواهید می‌توانید اتصال را قطع کنید. |

## Pricing

| key | old | new |
|---|---|---|
| `common.every.stage.of.your.growth.aa3e5831` | هر مرحله از رشد | هر مرحله از کار |
| `common.start.free.upgrade.to.professional.whenever.you.c6c74b6c` | رایگان شروع کنید؛ هر زمان که آماده‌ بودید به حرفه‌ای ارتقا دهید. پرداخت امن از طریق Stripe. | رایگان شروع کنید و هر وقت آماده بودید به طرح حرفه‌ای بروید. |
| `common.forever.5588655a` | / برای همیشه | / همیشه |
| `common.no.credit.card.required.5c2adccc` | بدون نیاز به کارت اعتباری | بدون نیاز به کارت بانکی |
| `common.connect.1.account.via.native.ea.914e9076` | اتصال 1 حساب از طریق EA بومی | اتصال یک حساب MT4/MT5 |
| `common.basic.calculations.win.rate.p.l.profit.2fe08aa1` | محاسبات پایه: نرخ برد، PnL، فاکتور سود | آمار پایه: نرخ برد، سود و زیان، فاکتور سود |
| `common.one.account.one.platform.0332054f` | یک حساب، یک پلتفرم | خروجی CSV |
| `common.most.popular.7a8cc941` | پرطرفدارترین | پیشنهاد ما |
| `common.for.serious.and.prop.traders.875e10c4` | برای تریدرهای جدی و پراپ | برای معامله‌گران جدی و پراپ |
| `common.monthly.6b4ea6e4` | / ماهانه | / ماه |
| `common.or.240.year.2.months.free.9253f888` | یا 240$ سالانه — 2 ماه رایگان | یا 240 دلار در سال (دو ماه رایگان) |
| `common.everything.in.free.c69a0d32` | همه‌چیز طرح رایگان | همهٔ امکانات طرح رایگان |
| `common.metaapi.cloud.sync.unlimited.047383f0` | همگام‌سازی ابری MetaApi — نامحدود | همگام‌سازی ابری MetaApi برای حساب‌های نامحدود |
| `common.advanced.analytics.engine.tagging.9cd63fb4` | موتور تحلیلی پیشرفته و برچسب‌گذاری | تحلیل پیشرفته و برچسب سِت‌آپ و اشتباه |
| `common.ai.trading.coach.with.weekly.insights.9fe5b04b` | مربی هوش مصنوعی با بینش هفتگی | مربی هوش مصنوعی با نکتهٔ هفتگی |
| `common.multi.account.portfolio.prop.monitor.12be1913` | پورتفولیو چندحسابی و مانیتور پراپ | چند حساب و پایش قوانین پراپ‌فرم |
| `common.real.time.alerts.verified.profile.b67b1e8c` | اعلان‌های لحظه‌ای و پروفایل تأییدشده | هشدار لحظه‌ای و پروفایل تأییدشده |
| `common.start.14.day.trial.d9e08362` | شروع 14 روزه | 14 روز رایگان امتحان کنید |
| `pages.landing.pricing.trial_no_card` | شروع آزمایشی بدون کارت بانکی | برای دورهٔ آزمایشی کارت بانکی لازم نیست |
| `common.for.prop.firms.and.brokers.7ac167c1` | برای پراپ فرم‌ها و بروکرها | برای پراپ‌فرم‌ها و بروکرها |
| `common.custom.b2b.solution.2f89594e` | راهکار B2B سفارشی | راهکار اختصاصی برای کسب‌وکار |
| `common.white.label.with.your.brand.896dc858` | وایت‌لیبل با برند اختصاصی شما | وایت‌لیبل با برند شما |
| `common.public.trader.performance.verification.8e6fbe7d` | تأییدیهٔ عمومی عملکرد معامله‌گران | تأیید عمومی عملکرد معامله‌گران |
| `common.peer.to.peer.copy.trading.engine.e1c13a5a` | موتور کپی‌تریدینگ همتا-به-همتا | موتور کپی‌تریدینگ |
| `common.full.multi.tenant.isolation.20e4cbb5` | ایزوله‌سازی کامل چندمستأجری | دادهٔ هر شرکت کاملاً جدا از بقیه |
| `common.enterprise.sla.dedicated.support.26db01e9` | SLA سازمانی و پشتیبانی اختصاصی | تعهد سطح خدمات (SLA) و پشتیبانی اختصاصی |
| `common.secure.payment.via.stripe.14.day.money.fa558835` | پرداخت امن از طریق Stripe • ضمانت بازگشت وجه 14 روزه | پرداخت امن از طریق Stripe. |

## Compare

| key | old | new |
|---|---|---|
| `landing.compare.title.prefix` | — | VELORA در برابر |
| `landing.compare.title.gold` | — | ژورنال دستی |
| `common.manual.journaling.and.outdated.tools.record.your.06a48147` | ژورنال‌نویسی دستی و ابزارهای قدیمی، معاملات شما را دیر و ناقص ثبت می‌کنند. VELORA کل زنجیره را خودکار و هوشمند می‌کند. | ژورنال دستی جواب می‌دهد، اگر هر شب برایش وقت بگذارید. VELORA ثبت را خودکار می‌کند تا وقتتان صرف مرور شود، نه تایپ. جایی هم که اکسل هنوز بهتر است، نوشته‌ایم. |
| `common.traditional.journals.db23ecd4` | ژورنال‌های سنتی | ژورنال‌های دیگر |
| `landing.compare.row.autosync` | — | ثبت خودکار معاملات MT4/MT5 |
| `landing.compare.row.live` | — | ثبت چند ثانیه بعد از بسته‌شدن معامله |
| `landing.compare.row.analytics` | — | تحلیل پیشرفته و نمودار تعاملی |
| `landing.compare.row.encryption` | — | رمزنگاری اطلاعات بروکر (AES-256-GCM) |
| `landing.compare.row.coach` | — | مربی رفتاری |
| `landing.compare.row.prop` | — | پایش قوانین پراپ‌فرم |
| `landing.compare.row.mobile` | — | اپ موبایل iOS و اندروید |
| `landing.compare.row.flex` | — | ستون و قالب کاملاً دلخواه |
| `landing.compare.limited` | — | محدود |
| `landing.compare.note` | — | ستون VELORA نسخه‌ای را نشان می‌دهد که هر قابلیت در آن عرضه می‌شود. نسخهٔ فعلی: v0.1 (بتای عمومی). |

## Faq

| key | old | new |
|---|---|---|
| `common.faq.d874deb8` | سوالات | پرسش‌ها |
| `common.frequently.asked.9a4b119e` | پاسخ سوال‌های | پرسش‌های |
| `common.which.trading.platforms.is.it.compatible.with.c74175d7` | با کدام پلتفرم‌های معاملاتی سازگار است؟ | با کدام پلتفرم‌های معاملاتی کار می‌کند؟ |
| `common.metatrader.4.5.via.metaapi.and.velora.3bb2a5ac` | متاتریدر 4 و 5 از طریق MetaApi و Expert Advisorهای بومی VELORA. علاوه بر آن اپلیکیشن‌های iOS و اندروید، و API باز برای توسعه‌دهندگان در نسخه‌های آینده. | با متاتریدر 4 و 5، از طریق MetaApi. در نسخه‌های بعدی، EA اختصاصی VELORA، اپ iOS و اندروید و API باز هم اضافه می‌شوند. |
| `common.will.my.old.trade.history.be.imported.e8c57bfa` | آیا تاریخچهٔ معاملات قدیمی‌ام وارد می‌شود؟ | تاریخچهٔ معاملات قبلی‌ام هم وارد می‌شود؟ |
| `common.yes.automatic.sync.supports.up.to.12.317c146b` | بله؛ همگام‌سازی خودکار تا 12 ماه از تاریخچهٔ حساب پشتیبانی می‌کند و برای موارد خاص، ورود دستی همیشه در دسترس است. | بله. هنگام اتصال تا 12 ماه از تاریخچهٔ حساب وارد می‌شود. ثبت دستی هم همیشه در دسترس است. |
| `common.how.is.my.broker.account.information.protected.38e5afb0` | اطلاعات حساب بروکر من چگونه محافظت می‌شود؟ | اطلاعات حساب بروکرم چطور محافظت می‌شود؟ |
| `common.is.it.suitable.for.prop.traders.3a01afe8` | آیا برای تریدرهای پراپ مناسب است؟ | برای معامله‌گران پراپ مناسب است؟ |
| `common.yes.real.time.monitoring.of.daily.and.85279d66` | بله؛ مانیتور لحظه‌ای دراودان روزانه و کل، سقف سود، نرمال‌سازی ارز بین حساب‌ها و هشدار فوری در آستانهٔ قوانین پراپ فرم — دقیقاً برای چالش‌های پراپ طراحی شده است. | بله. پایش افت سرمایهٔ روزانه و کل، سقف سود، یکسان‌سازی ارز بین حساب‌ها و هشدار پیش از رسیدن به قوانین پراپ‌فرم برای همین کار ساخته می‌شود و با نسخهٔ v1.5 عرضه می‌شود. |
| `common.can.i.export.my.data.970dc195` | آیا می‌توانم داده‌هایم را خروجی بگیرم؟ | می‌توانم از داده‌هایم خروجی بگیرم؟ |
| `common.absolutely.csv.and.pdf.exports.are.available.dd2a64d8` | قطعاً؛ خروجی CSV و PDF از تمام گزارش‌ها و داده‌ها در دسترس است — داده‌ها همیشه متعلق به شماست. | بله. از همهٔ گزارش‌ها و داده‌ها خروجی CSV و PDF می‌گیرید. داده‌ها مال شماست. |
| `common.does.the.free.plan.have.limitations.6ebb6104` | طرح رایگان محدودیت دارد؟ | طرح رایگان چه محدودیتی دارد؟ |
| `common.no.the.free.plan.is.free.forever.c18bb6f2` | خیر؛ طرح رایگان برای همیشه رایگان است و بدون کارت اعتباری فعال می‌شود. محدودیت فقط در تعداد حساب متصل و دسترسی به تحلیل‌های پیشرفته است. | طرح رایگان همیشه رایگان است و کارت بانکی نمی‌خواهد. محدودیت آن فقط در تعداد حساب متصل و دسترسی به تحلیل‌های پیشرفته است. |

## Roadmap (customer-facing)

| key | old | new |
|---|---|---|
| `landing.roadmap.title.prefix` | — | آنچه امروز آماده است، |
| `landing.roadmap.title.gold` | — | و آنچه در راه است |
| `landing.roadmap.sub` | — | VELORA در بتای عمومی است. هر نسخه یک قابلیت کامل اضافه می‌کند. این ترتیب برنامهٔ فعلی ماست و ممکن است تغییر کند. |
| `landing.roadmap.stage.now` | — | اکنون |
| `landing.roadmap.stage.next` | — | بعدی |
| `landing.roadmap.stage.later` | — | بعدتر |
| `landing.roadmap.core.title` | — | هستهٔ ژورنال |
| `landing.roadmap.core.body` | — | حساب کاربری، ژورنال دستی و محاسبهٔ دقیق سود و زیان |
| `landing.roadmap.sync.title` | — | همگام‌سازی ابری |
| `landing.roadmap.sync.body` | — | اتصال MetaApi و ثبت خودکار معاملات زنده |
| `landing.roadmap.coach.title` | — | مربی و طرح حرفه‌ای |
| `landing.roadmap.coach.body` | — | مربی معاملاتی، اشتراک حرفه‌ای و پرداخت با Stripe |
| `landing.roadmap.mobile.title` | — | EA و موبایل |
| `landing.roadmap.mobile.body` | — | EA اختصاصی MT4/MT5 و اپ iOS و اندروید |
| `landing.roadmap.b2b.title` | — | پراپ‌فرم‌ها و کپی |
| `landing.roadmap.b2b.body` | — | وایت‌لیبل برای پراپ‌فرم‌ها و کپی‌تریدینگ |
| `landing.roadmap.api.title` | — | API باز |
| `landing.roadmap.api.body` | — | مربی صوتی، مدل‌های پیش‌بینی و API باز |
| `common.roadmap.44b96602` | نقشه راه | نقشهٔ راه |
| `common.view.full.roadmap.c40d2d3a` | مشاهدهٔ نقشهٔ راه کامل | دیدن نقشهٔ راه |

## Founder note (draft for the owner; not rendered while any [placeholder] remains)

| key | old | new |
|---|---|---|
| `landing.founder.eyebrow` | — | چرا VELORA را ساختیم |
| `landing.founder.title` | — | [عنوان کوتاه، به قلم بنیان‌گذار] |
| `landing.founder.note` | — | [پیش‌نویس، لطفاً با تجربهٔ واقعی خودتان جایگزین کنید:] سال‌ها ژورنالم را در اکسل نوشتم. هر شب نیم ساعت تایپ می‌کردم و آخر ماه هنوز نمی‌دانستم چرا ضرر کرده‌ام. VELORA را ساختیم تا ثبت خودکار باشد و وقت معامله‌گر صرف دیدن الگوهای خودش شود. |
| `landing.founder.signature` | — | [نام بنیان‌گذار]، بنیان‌گذار VELORA |

## Final cta

| key | old | new |
|---|---|---|
| `common.ready.to.become.a.f5e10e44` | آماده‌اید تبدیل شوید به یک | هفتهٔ اول را |
| `common.better.trader.667f510f` | معامله‌گر بهتر | همین امروز ثبت کنید |
| `landing.cta.body` | — | رایگان شروع کنید، حسابتان را وصل کنید و بعد از اولین هفته ببینید معاملاتتان چه الگویی دارند. |
| `common.join.thousands.of.traders.improving.their.performance.b82d28a4` | به هزاران معامله‌گری بپیوندید که عملکرد خود را با هوش مصنوعی بهبود می‌دهند. | رایگان شروع کنید، حسابتان را وصل کنید و بعد از اولین هفته ببینید معاملاتتان چه الگویی دارند. |
| `common.no.credit.card.required.free.forever.plan.e63e7112` | بدون نیاز به کارت بانکی • طرح رایگان همیشگی | بدون نیاز به کارت بانکی · طرح رایگان همیشگی |

## Footer

| key | old | new |
|---|---|---|
| `common.your.ai.trading.workspace.c1bbc06f` | فضای کار معاملاتی هوشمند شما | ژورنال و تحلیل معاملات |
| `common.analyze.improve.trade.smarter.01146155` | تحلیل کنید. بهبود دهید. هوشمندانه‌تر معامله کنید. | هر معامله ثبت می‌شود تا الگوی بعدی را زودتر ببینید. |
| `landing.footer.insights` | — | بینش‌ها |
| `landing.footer.languages` | — | فارسی و انگلیسی |
| `common.stay.ahead.of.the.market.22017498` | یک قدم جلوتر از بازار باشید | خبرنامهٔ VELORA |
| `common.receive.product.updates.ai.insights.and.trading.332a67e0` | به‌روزرسانی محصول، بینش‌های هوش مصنوعی و نکات معاملاتی را دریافت کنید. | تغییرات محصول و نکته‌های معاملاتی را با ایمیل بگیرید. |
| `common.subscribed.you.ll.be.the.first.to.1d9ddce2` | ✓ عضو شدید! شما جزو اولین نفرات مطلع خواهید بود. | عضو شدید. خبر نسخه‌های بعدی را اول برای شما می‌فرستیم. |
| `common.privacy.policy.117c4141` | سیاست حریم خصوصی (Privacy Policy) | سیاست حریم خصوصی |
| `common.terms.of.service.6f420eb9` | شرایط استفاده از خدمات (Terms of Service) | شرایط استفاده |
| `common.everything.a.professional.trader.needs.68326da2` | هرآنچه یک معامله‌گر حرفه‌ای نیاز دارد. | هرآنچه برای مرور معاملات لازم دارید، |
| `common.except.the.buy.button.935400fb` | به‌جز دکمه خرید. | به‌جز دکمهٔ خرید. |
| `common.velora.is.a.trade.journaling.performance.analytics.64749ca5` | ولورا ابزار ژورنال‌نویسی و تحلیل عملکرد معاملات است — نه مشاوره مالی. معامله‌گری با ریسک همراه است. | VELORA ابزار ژورنال و تحلیل عملکرد معاملات است، نه مشاورهٔ مالی. معامله‌گری با ریسک همراه است. |
| `common.ai.analysis.712f67b8` | تحلیل هوش مصنوعی | بینش‌ها |

## Seo / meta (term consistency)

| key | old | new |
|---|---|---|
| `pages.landing.ai.powered.trading.journal.for.recording.analyzing.ec688e05` | ژورنال هوشمند معاملات برای ثبت، تحلیل و بهبود عملکرد تریدرها در فارکس، کریپتو و بازارهای مالی. | ژورنال معاملاتی برای ثبت، تحلیل و بهبود عملکرد معامله‌گران فارکس، کریپتو و بازارهای مالی. |

## Structural changes (components)

- **Tour captions** (`TourCaptions.tsx`): the five chapters now tell one sample week (`landing.story.ch1–5.*`), labels Monday / Friday / Coach / Security / Next week.
- **Stats** (`Stats.tsx`): the "analytics in under 100 ms" stat is replaced by "3 fields to connect" (`landing.stats.fields`). The 3 s and 50 ms figures now appear only here, each with its scope.
- **Monthly chart** (`DashboardPreview.tsx`): month labels use new keys `landing.chart.m01–m12` (the 12 months ending at the sample trade's month, Shahrivar 1405 / Sep 2026); the visible quarter row uses `landing.chart.q1–q4` (Persian seasons with year in fa, Q4 2025–Q3 2026 in en). The sample date moved from 16 Mordad 1405 to Monday 16 Shahrivar 1405 (7 Sep 2026) so the last bar, the quarter labels and the date agree in both calendars. Sidebar line «ارتقا در v1.0» removed.
- **First journal row** (hero and tour): tag «صبر ✓» → «خروج زود» (`landing.story.tag.early`), so the story's reviewed trade carries its mistake tag.
- **Security** (`SecurityBand.tsx`): four plain-language items (`landing.security.*`) replace HMAC / JWT+RBAC / DECIMAL.
- **Compare** (`Compare.tsx`): data-driven rows (`landing.compare.row.*`); the VELORA column shows the version each item ships in; a "fully custom layout" row where Excel wins; footnote `landing.compare.note`. Title "Why VELORA?" → "VELORA vs. the manual journal".
- **Roadmap** (`Roadmap.tsx`): Now / Next / Later nodes (`landing.roadmap.*`), no phases or week numbers. The roadmap data files used elsewhere are untouched.
- **CTA band**: trailing "?" removed; body uses `landing.cta.body` (the "thousands of traders" line is gone).
- **Founder note** (`FounderNote.tsx`, new, before the CTA): draft in `landing.founder.*`; it renders nothing while any `[placeholder]` remains.
- **Header / footer**: nav item «هوش مصنوعی» → «مربی» (`landing.nav.coach`); footer «تحلیل هوش مصنوعی» → «بینش‌ها» (`landing.footer.insights`); «ساخته‌شده برای معامله‌گران سراسر جهان 🌎» → «فارسی و انگلیسی» (`landing.footer.languages`).
- **CSS** (`landing-pro.css`): readable colour for version/"Limited" cells in the compare table; Persian face for the season labels under the monthly chart.
