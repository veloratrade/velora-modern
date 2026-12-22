// GENERATED ONCE from Legacy localized/en/index.html @edede31 by /tmp/conv/convert.py,
// then maintained by hand. Class names / structure are the visual contract (KEEP THE LOOK);
// all copy comes from the fa/en catalogs via t()/ta(); numbers via f(); literal text via d().
import type { LandingI18n } from "../landingI18n";
import { SecurityItems } from "./SecurityBand";
import { TourCaptions } from "./TourCaptions";

export function DashboardPreview({ l }: { l: LandingI18n }) {
  const { t, ta, d, f } = l;
  // the story's sample trade (the first journal row): it travels through all five chapters
  const trade = f("currency", "235", {"maximumFractionDigits":0,"signDisplay":"always"}, "USD");
  return (
    <>
      <section className="sec-pt-30" id="dashboard">
        {" "}
        <div className="wrap">
          {" "}
          <div className="sec-head reveal">
            {" "}
            <span className="eyebrow">{t("common.dashboard.preview.bede2f09")}</span>
            {" "}
            <h2 className="sec-title">
              <span>{t("common.dashboard.that.a030071e")}</span>
              {" "}
              <span className="gold">{t("common.speaks.for.itself.d5b38095")}</span>
            </h2>
            {" "}
            <p className="sec-sub">{t("common.not.just.a.chart.ai.score.risk.77fa217e")}</p>
            {" "}
          </div>
          {" "}
          <div className="tour" id="tour" data-tour="" aria-label={ta("landing.tour.aria")}>
          <div className="tour-stage">
          <canvas className="tour-gl" aria-hidden="true" />
          <div className="tour-env" aria-hidden="true">
            <i className="tour-glow" />
            <i className="tour-floor" />
            <i className="tour-beam" />
          </div>
          <span className="tour-sample">{t("landing.tour.sample")}</span>
          <div className="tour-cam" data-tour-cam="">
          <div className="db-shell" data-layer="shell">
            <i className="tour-slab" aria-hidden="true"><i /><i /><i /></i>
            <div className="tour-trade" aria-hidden="true">
              <i className="tt-dot" />
              <b>{t("common.xauusd.buy.99fd3f2e")}</b>
              <span className="tt-pnl">{trade}</span>
            </div>
            {" "}
            <div className="db-chrome">
              {" "}
              <div className="db-dots">
                <i />
                <i />
                <i />
              </div>
              {" "}
              <span className="db-url">{t("common.app.velora.io.dashboard.1cded260")}</span>
              {" "}
              <span className="db-live">
                <span className="pulse-dot" />
                <span>{t("common.live.sync.57f5df8d")}</span>
              </span>
              {" "}
            </div>
            {" "}
            <div className="db">
              {" "}
              <aside className="db-side" data-layer="nav">
                {" "}
                <div className="db-logo">
                  {" "}
                  <svg viewBox="0 0 64 64">
                    <path d="M8 10L21 10L32 52L43 10L56 10L32 58Z" fill="#1c1303" />
                    <path d="M8 10L21 10L32 52L43 10L56 10L32 58Z" fill="url(#lgA)" />
                    <path d="M43 10L32 52L32 58L56 10Z" fill="url(#lgA)" />
                    <path d="M32 14V24M32 37V52" stroke="url(#lgC)" strokeWidth="2.6" />
                    <rect fill="url(#lgC)" height="13" width="7" x="28.5" y="24" />
                    <path d="M32 6.5L33.3 9.7L36.5 11L33.3 12.3L32 15.5L30.7 12.3L27.5 11L30.7 9.7Z" fill="#f7e3a1" />
                  </svg>
                  {" "}
                  <span>{t("common.velora.2e043621")}</span>
                  {" "}
                </div>
                {" "}
                <a className="on" href="#top">
                  <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M3 10.5L12 3l9 7.5M5 9v11h14V9" />
                  </svg>
                  <span>{t("common.dashboard.2aea7aaf")}</span>
                </a>
                {" "}
                <a href="#top">
                  <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                    <path d="M9 8h6M9 12h6M9 16h4" />
                  </svg>
                  <span>{t("common.trades.c19408e7")}</span>
                </a>
                {" "}
                <a href="#top">
                  <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                  </svg>
                  <span>{t("common.analytics.ce6514dc")}</span>
                </a>
                {" "}
                <a href="#top">
                  <svg fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
                  </svg>
                  <span>{t("common.ai.trading.coach.15142b84")}</span>
                </a>
                {" "}
                <a href="#top">
                  <svg fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z" />
                  </svg>
                  <span>{t("common.prop.firm.f482924c")}</span>
                </a>
                {" "}
                <a href="#top">
                  <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
                  </svg>
                  <span>{t("common.settings.a8a6c676")}</span>
                </a>
                {" "}
                <div className="db-side-foot">
                  <span>{t("common.plan.e9087d4a")}</span>
                  {" "}
                  <b>{t("common.professional.ff595889")}</b>
                  <br />
                  <span>{t("common.29.mo.28176e72")}</span>
                  <br />
                  <span>{t("common.upgrade.at.v1.0.53e402b9")}</span>
                </div>
                {" "}
              </aside>
              {" "}
              <div className="db-main">
                {" "}
                <div className="db-head" data-layer="head">
                  {" "}
                  <div>
                    {" "}
                    <h4>{t("common.performance.dashboard.27cc8506")}</h4>
                    {" "}
                    <span className="sub">{t("common.aug.7.2026.mt5.account.1234567.profile.3dfdbee3")}</span>
                    {" "}
                  </div>
                  {" "}
                  <div className="db-head-actions">
                    {" "}
                    <span className="db-pill ok">{t("common.sync.active.5e01fe52")}</span>
                    {" "}
                    <span className="db-pill">{t("common.csv.report.abc12594")}</span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <div className="db-kpis" data-layer="analytics">
                  {" "}
                  <div className="kpi gauge-card">
                    {" "}
                    <span className="k-label">{t("common.ai.score.373b21a0")}</span>
                    {" "}
                    <div className="k-gauge">
                      {" "}
                      <svg viewBox="0 0 64 64">
                        <circle className="track" cx="32" cy="32" r="26" />
                        <circle className="fill" cx="32" cy="32" data-pct="78" r="26" />
                      </svg>
                      {" "}
                      <span className="v" data-format="number">{f("number", "78", {"maximumFractionDigits":0})}</span>
                      {" "}
                    </div>
                    {" "}
                    <span className="k-trend">{t("common.6.vs.last.week.09f03d0a")}</span>
                    {" "}
                  </div>
                  {" "}
                  <div className="kpi gauge-card">
                    {" "}
                    <span className="k-label">{t("common.risk.level.ae90a178")}</span>
                    {" "}
                    <div className="k-gauge">
                      {" "}
                      <svg viewBox="0 0 64 64">
                        <circle className="track" cx="32" cy="32" r="26" />
                        <circle className="fill" cx="32" cy="32" data-pct="32" r="26" />
                      </svg>
                      {" "}
                      <span className="v" data-format="number">{f("number", "32", {"maximumFractionDigits":0})}</span>
                      {" "}
                    </div>
                    {" "}
                    <span className="k-trend">{t("common.low.risk.3ff4bd70")}</span>
                    {" "}
                  </div>
                  {" "}
                  <div className="kpi">
                    {" "}
                    <div className="k-head">
                      <span className="k-label">{t("common.performance.consistency.bf71c316")}</span>
                      <span className="k-trend">{t("common.excellent.9c67b8eb")}</span>
                    </div>
                    {" "}
                    <div className="k-val">
                      <b data-format="percent">{f("percent", "0.86", {"maximumFractionDigits":0})}</b>
                    </div>
                    {" "}
                    <div className="k-bar">
                      <i data-w="86" />
                    </div>
                    {" "}
                    <span className="k-label k-label-note">{t("common.monthly.p.l.std.deviation.4.1.162cb5e3")}</span>
                    {" "}
                  </div>
                  {" "}
                  <div className="kpi">
                    {" "}
                    <div className="k-head">
                      <span className="k-label">{t("common.profit.factor.4f05d40f")}</span>
                      <span className="k-trend" data-format="number">{f("number", "0.14", {"signDisplay":"always","minimumFractionDigits":2,"maximumFractionDigits":2})}</span>
                    </div>
                    {" "}
                    <div className="k-val">
                      <b data-format="number">{f("number", "1.82", {"minimumFractionDigits":2,"maximumFractionDigits":2})}</b>
                    </div>
                    {" "}
                    <div className="k-bar">
                      <i data-w="91" />
                    </div>
                    {" "}
                    <span className="k-label k-label-note">{t("common.gross.profit.to.gross.loss.ratio.f9b8222e")}</span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <div className="db-grid">
                  {" "}
                  <div className="db-panel" data-chart="" data-layer="analytics" data-focus-target="analytics">
                    {" "}
                    <div className="p-head">
                      {" "}
                      <b>
                        <span>{t("common.equity.curve.cf3d44ce")}</span>
                        {" "}
                        <span className="p-sub">{t("common.win.rate.68.avg.r.1.4r.2e29c081")}</span>
                      </b>
                      {" "}
                      <div className="tabs">
                        <button data-tab="day">{t("common.day.1d1c9f12")}</button>
                        <button className="on" data-tab="week">{t("common.week.52f397eb")}</button>
                        <button data-tab="month">{t("common.month.91b3d6d5")}</button>
                      </div>
                      {" "}
                    </div>
                    {" "}
                    <div className="eq-chart">
                      {" "}
                      <svg preserveAspectRatio="none" viewBox="0 0 620 200">
                        <line className="eq-gridline" x1="0" x2="620" y1="40" y2="40" />
                        <line className="eq-gridline" x1="0" x2="620" y1="80" y2="80" />
                        <line className="eq-gridline" x1="0" x2="620" y1="120" y2="120" />
                        <line className="eq-gridline" x1="0" x2="620" y1="160" y2="160" />
                        <path className="eq-area" d="M10,152 C55,134 85,146 125,126 C165,108 200,120 240,102 C280,86 315,96 355,78 C395,62 425,72 465,54 C505,38 545,44 610,26 L610,200 L10,200 Z" data-dday="M10,120 C45,132 62,94 92,102 C122,110 140,78 170,86 C200,94 222,62 252,70 C282,78 300,50 330,58 C360,66 382,42 412,50 C442,58 470,34 520,38 C560,41 585,30 610,28 L610,200 L10,200 Z" data-dmonth="M10,168 C60,152 90,160 130,140 C170,122 200,134 240,114 C280,96 310,106 350,86 C390,68 420,78 460,60 C500,42 540,50 610,28 L610,200 L10,200 Z" data-dweek="M10,152 C55,134 85,146 125,126 C165,108 200,120 240,102 C280,86 315,96 355,78 C395,62 425,72 465,54 C505,38 545,44 610,26 L610,200 L10,200 Z" fill="url(#lgArea)" />
                        <path className="eq-path" d="M10,152 C55,134 85,146 125,126 C165,108 200,120 240,102 C280,86 315,96 355,78 C395,62 425,72 465,54 C505,38 545,44 610,26" data-dday="M10,120 C45,132 62,94 92,102 C122,110 140,78 170,86 C200,94 222,62 252,70 C282,78 300,50 330,58 C360,66 382,42 412,50 C442,58 470,34 520,38 C560,41 585,30 610,28" data-dmonth="M10,168 C60,152 90,160 130,140 C170,122 200,134 240,114 C280,96 310,106 350,86 C390,68 420,78 460,60 C500,42 540,50 610,28" data-dweek="M10,152 C55,134 85,146 125,126 C165,108 200,120 240,102 C280,86 315,96 355,78 C395,62 425,72 465,54 C505,38 545,44 610,26" />
                        <circle className="eq-ring" cx="610" cy="26" r="9" />
                        <circle className="eq-dot" cx="610" cy="26" r="4" />
                      </svg>
                      <span className="thread-tag eq-tag" data-thread="analytics">
                        <small>{t("landing.tour.thread.newest")}</small>
                        <b>{trade}</b>
                      </span>
                      {" "}
                    </div>
                    {" "}
                  </div>
                  {" "}
                  <div className="db-grid2">
                    {" "}
                    <div className="db-panel" data-layer="coach" data-focus-target="coach">
                      {" "}
                      <div className="p-head">
                        <b>{t("common.trading.psychology.b9457435")}</b>
                        <span className="p-sub">{t("common.based.on.last.50.trades.10af7ce2")}</span>
                      </div>
                      {" "}
                      <div className="ai-insight">
                        {" "}
                        <svg fill="none" viewBox="0 0 24 24">
                          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="#e9c45c" />
                        </svg>
                        {" "}
                        <span>
                          <b className="ai-insight-lead">{t("common.ai.coach.4d4ff617")}</b>
                          {" "}
                          <span>{t("common.in.the.last.3.trades.early.profit.3df14bce")}</span>
                        </span>
                        {" "}
                      </div>
                      <div className="thread-ref" data-thread="coach">
                        <span className="thread-ref-label">{t("landing.tour.thread.coach")}</span>
                        <b>{t("common.xauusd.buy.99fd3f2e")}</b>
                        <span className="thread-ref-pnl">{trade}</span>
                      </div>
                      {" "}
                      <div className="psy-bars">
                        {" "}
                        <div className="psy-row">
                          <div className="psy-top">
                            <b>{t("common.patience.discipline.fb67fd0a")}</b>
                            <span data-format="percent">{f("percent", "0.82", {"maximumFractionDigits":0})}</span>
                          </div>
                          <div className="psy-track">
                            <i data-w="82" />
                          </div>
                        </div>
                        {" "}
                        <div className="psy-row">
                          <div className="psy-top">
                            <b>{t("common.plan.compliance.trading.fb7b17b6")}</b>
                            <span data-format="percent">{f("percent", "0.74", {"maximumFractionDigits":0})}</span>
                          </div>
                          <div className="psy-track">
                            <i data-w="74" />
                          </div>
                        </div>
                        {" "}
                        <div className="psy-row">
                          <div className="psy-top">
                            <b>{t("common.emotional.control.c1483690")}</b>
                            <span data-format="percent">{f("percent", "0.68", {"maximumFractionDigits":0})}</span>
                          </div>
                          <div className="psy-track">
                            <i data-w="68" />
                          </div>
                        </div>
                        {" "}
                        <div className="psy-row">
                          <div className="psy-top">
                            <b>{t("common.destructive.behavior.overtrading.5f917d7a")}</b>
                            <span data-format="percent">{f("percent", "0.18", {"maximumFractionDigits":0})}</span>
                          </div>
                          <div className="psy-track">
                            <i className="psy-bad" data-w="18" />
                          </div>
                        </div>
                        {" "}
                      </div>
                      {" "}
                    </div>
                    {" "}
                    <div className="db-panel" data-layer="journal" data-focus-target="journal">
                      {" "}
                      <div className="p-head">
                        <b>{t("common.journal.timeline.5ff74157")}</b>
                        <span className="p-sub">{t("common.today.5.trades.fa686ee7")}</span>
                      </div>
                      {" "}
                      <div className="tl-list">
                        {" "}
                        <div className="tl-row" data-thread="journal">
                          <span className="tl-dot up" />
                          <div className="tl-mid">
                            <b>{t("common.xauusd.buy.99fd3f2e")}</b>
                            <span data-format="time">{f("time", "09:42", undefined)}</span>
                            <span className="thread-badge">{t("landing.tour.thread.synced")}</span>
                          </div>
                          <div className="tl-tags">
                            <span className="tl-tag">
                              {"FVG"}
                            </span>
                            <span className="tl-tag">{t("common.patience.a0ecfb88")}</span>
                          </div>
                          <span className="tl-pnl up" data-format="currency">{f("currency", "235", {"maximumFractionDigits":0,"signDisplay":"always"}, "USD")}</span>
                        </div>
                        {" "}
                        <div className="tl-row">
                          <span className="tl-dot dn" />
                          <div className="tl-mid">
                            <b>{t("common.eurusd.sell.e06773a4")}</b>
                            <span data-format="time">{f("time", "11:07", undefined)}</span>
                          </div>
                          <div className="tl-tags">
                            <span className="tl-tag">{t("common.news.bba91630")}</span>
                            <span className="tl-tag bad">{t("common.revenge.15fd530d")}</span>
                          </div>
                          <span className="tl-pnl dn" data-format="currency">{f("currency", "-84", {"maximumFractionDigits":0}, "USD")}</span>
                        </div>
                        {" "}
                        <div className="tl-row">
                          <span className="tl-dot up" />
                          <div className="tl-mid">
                            <b>{t("common.gbpjpy.buy.dc98793b")}</b>
                            <span data-format="time">{f("time", "14:30", undefined)}</span>
                          </div>
                          <div className="tl-tags">
                            <span className="tl-tag">{t("common.breakout.996966cf")}</span>
                            <span className="tl-tag">{t("common.discipline.598e4e4b")}</span>
                          </div>
                          <span className="tl-pnl up" data-format="currency">{f("currency", "112", {"maximumFractionDigits":0,"signDisplay":"always"}, "USD")}</span>
                        </div>
                        {" "}
                        <div className="tl-row">
                          <span className="tl-dot up" />
                          <div className="tl-mid">
                            <b>{t("common.us30.sell.61d269c4")}</b>
                            <span data-format="time">{f("time", "16:55", undefined)}</span>
                          </div>
                          <div className="tl-tags">
                            <span className="tl-tag">{t("common.liquidity.24b3f592")}</span>
                          </div>
                          <span className="tl-pnl up" data-format="currency">{f("currency", "48", {"maximumFractionDigits":0,"signDisplay":"always"}, "USD")}</span>
                        </div>
                        {" "}
                        <div className="tl-row">
                          <span className="tl-dot dn" />
                          <div className="tl-mid">
                            <b>{t("common.xauusd.buy.99fd3f2e")}</b>
                            <span data-format="time">{f("time", "19:12", undefined)}</span>
                          </div>
                          <div className="tl-tags">
                            <span className="tl-tag bad">{t("common.overtrade.f8769d69")}</span>
                          </div>
                          <span className="tl-pnl dn" data-format="currency">{f("currency", "-140", {"maximumFractionDigits":0}, "USD")}</span>
                        </div>
                        {" "}
                      </div>
                      {" "}
                    </div>
                    {" "}
                  </div>
                  {" "}
                  <div className="db-panel wide" data-layer="growth" data-focus-target="growth">
                    {" "}
                    <div className="p-head">
                      <b>{t("common.monthly.consistency.82118865")}</b>
                      <span className="p-sub">{t("common.last.12.months.net.p.l.per.c8dec9f5")}</span>
                    </div>
                    {" "}
                    <div className="cons-bars" data-avg={ta("landing.tour.chart.average")}>
                      {/* tour only: the y-axis the close-up starts at 50 (labelled, so the scale stays honest) */}
                      <div className="cons-axis" aria-hidden="true">
                        <span><i>{d("100")}</i></span>
                        <span><i>{d("75")}</i></span>
                        <span><i>{d("50")}</i></span>
                      </div>
                      {" "}
                      <div className="cb" data-score="62">
                        <i data-h="62" />
                        <span>{t("common.jan.69521087")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="70">
                        <i data-h="70" />
                        <span>{t("common.and.8a0773bd")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="66">
                        <i data-h="66" />
                        <span>{t("common.mar.a533e228")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="74">
                        <i data-h="74" />
                        <span>{t("common.apr.3ef35c2f")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="78">
                        <i data-h="78" />
                        <span>{t("common.may.6707a986")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="71">
                        <i data-h="71" />
                        <span>{t("common.jun.8b1282ff")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="80">
                        <i data-h="80" />
                        <span>{t("common.jul.e299bc1e")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="84">
                        <i data-h="84" />
                        <span>{t("common.aug.6aaa9b54")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="79">
                        <i data-h="79" />
                        <span>{t("common.sep.5686f02b")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="86">
                        <i data-h="86" />
                        <span>{t("common.oct.9a62ad1b")}</span>
                      </div>
                      {" "}
                      <div className="cb" data-score="88">
                        <i data-h="88" />
                        <span>{t("common.bahman.4f6f50e7")}</span>
                      </div>
                      {" "}
                      <div className="cb hot" data-score="86">
                        <b className="cb-add" data-thread="growth" aria-hidden="true">
                          <em className="thread-tag cb-tag">
                            <small>{t("landing.tour.thread.month")}</small>
                            <span>{trade}</span>
                          </em>
                        </b>
                        <i data-h="86" />
                        <span>{t("common.esfand.7c1bdb0e")}</span>
                      </div>
                      {" "}
                    </div>
                    <div className="cons-quarters" aria-hidden="true">
                      <span>
                        {d("Q1")}
                      </span>
                      <span>
                        {d("Q2")}
                      </span>
                      <span>
                        {d("Q3")}
                      </span>
                      <span>
                        {d("Q4")}
                      </span>
                    </div>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="db-panel tour-sec" data-layer="security" data-focus-target="security">
              <div className="p-head">
                <b>{t("common.settings.a8a6c676")}</b>
                <span className="p-sub">{t("landing.tour.ch4.label")}</span>
              </div>
              <div className="thread-vault" data-thread="security">
                <div className="tv-head">
                  <svg fill="none" viewBox="0 0 24 24" aria-hidden="true">
                    <rect height="10" rx="2.5" stroke="currentColor" strokeWidth="1.7" width="16" x="4" y="10" />
                    <path className="tv-shackle" d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                  <span className="tv-state tv-state-run">{t("landing.tour.thread.encrypting")}</span>
                  <span className="tv-state tv-state-done">{t("landing.tour.thread.encrypted")}</span>
                  <span className="tv-algo">{d("AES-256-GCM")}</span>
                </div>
                <div className="tv-fields">
                  <span className="tv-f"><span className="tv-plain">{t("common.xauusd.buy.99fd3f2e")}</span><code className="tv-cipher">{"q7Rk2vXe9TbN0wLc"}</code></span>
                  <span className="tv-f"><span className="tv-plain">{trade}</span><code className="tv-cipher">{"Zf41uHs8Pa"}</code></span>
                  <span className="tv-f"><span className="tv-plain">{f("time", "09:42", undefined)}</span><code className="tv-cipher">{"c3Jm0Q=="}</code></span>
                </div>
              </div>
              <SecurityItems l={l} compact />
            </div>
          </div>
          </div>
          <canvas className="tour-trail" aria-hidden="true" />
          <i className="tour-vignette" aria-hidden="true" />
          <TourCaptions l={l} />
          </div>
          </div>
          {" "}
          <p className="foot-note foot-note-tight">{t("common.ui.preview.combination.of.roadmap.features.v0.74d24e51")}</p>
          {" "}
        </div>
        {" "}
      </section>
    </>
  );
}
