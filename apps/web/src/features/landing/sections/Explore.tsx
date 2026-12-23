// Explorable 3D section ("configurator"): three real product modules (journal, coach, security) stand in
// a shallow arc. Click/tap/Enter flies the camera into one; every lit part opens a detail card in place;
// "Exit" / Esc / browser back flies out and the module's glass door closes. Built from the product's real
// UI classes (.db-panel, .tl-row, .xg, .ai-insight, .thread-vault), never screenshots or decorative models.
// Behaviour lives in the ExploreRuntime client island; all copy comes from the catalogs.
// All numbers are sample data (the same sample week the scroll tour tells), labelled as such.
import type { ReactNode } from "react";
import type { LandingI18n } from "../landingI18n";

type Mod = "journal" | "coach" | "security";

function Card({ id, title, children, l }: { id: string; title: ReactNode; children: ReactNode; l: LandingI18n }) {
  return (
    <div className="xp-card" id={`xp-card-${id}`} data-card={id} role="group" aria-labelledby={`xp-card-${id}-t`} tabIndex={-1}>
      <div className="xp-card-head">
        <b id={`xp-card-${id}-t`}>{title}</b>
        <button type="button" className="xp-card-x" data-xp-close="" aria-label={l.ta("landing.explore.close")}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div className="xp-card-body">{children}</div>
    </div>
  );
}

/** a hotspot: the real UI element itself is the button; the pin marks it as clickable */
function Hot({ id, className, label, children }: { id: string; className?: string; label: string; children: ReactNode }) {
  return (
    <button type="button" className={`xp-hot ${className ?? ""}`} data-hot={id} aria-expanded="false" aria-controls={`xp-card-${id}`} aria-label={label}>
      {children}
      <i className="xp-pin" aria-hidden="true" />
    </button>
  );
}

export function Explore({ l }: { l: LandingI18n }) {
  const { t, ta, d, f } = l;
  const money = (v: string) => f("currency", v, v.startsWith("-") ? { maximumFractionDigits: 0 } : { maximumFractionDigits: 0, signDisplay: "always" }, "USD");
  const early = <span className="tl-tag tl-early">{t("landing.story.tag.early")}</span>;
  const R = (v: string) => <span className="xp-r"><bdi dir="ltr">{v}{"R"}</bdi></span>;
  const gauge = (wk: 1 | 2, label: string, to: string, w: number) => (
    <span className="psy-row xg-row" data-week={wk}>
      <span className="psy-top">
        <b>{t(label)}</b>
        <span className="xg-val"><bdi dir="ltr">{to}{"R"}</bdi></span>
      </span>
      <span className="xg-bar">
        <span className="psy-track xg-track"><i data-w={w} /></span>
        <span className="xg-target" aria-hidden="true"><i /><span>{t("landing.week.exit.target")}{" "}<bdi dir="ltr">{"1.5R"}</bdi></span></span>
      </span>
    </span>
  );
  const row = (i: number, sym: string, time: string, pnl: string, tags: ReactNode, extra?: ReactNode) => (
    <span className="tl-row xp-row">
      <span className={`tl-dot ${pnl.startsWith("-") ? "dn" : "up"}`} />
      <span className="tl-mid">
        <b>{t(sym)}</b>
        <span className="tl-when">{t(`landing.week.d${i}`)}{" "}{f("time", time, undefined)}</span>
      </span>
      <span className="tl-tags">{tags}</span>
      {extra}
      <span className={`tl-pnl ${pnl.startsWith("-") ? "dn" : "up"}`}>{money(pnl)}</span>
    </span>
  );
  const kv = (k: string, v: ReactNode) => (
    <div className="xp-kv"><span>{t(k)}</span><b>{v}</b></div>
  );

  const mods: { id: Mod; num: string; tint: string; icon: ReactNode; ui: ReactNode }[] = [
    {
      id: "journal", num: "01", tint: "sync",
      icon: <path d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zM9 8h6M9 12h6M9 16h4" />,
      ui: (
        <>
          <div className="xp-grid">
            <div className="db-panel xp-p xp-jlist">
              <div className="p-head">
                <b>{t("common.journal.timeline.5ff74157")}</b>
                <span className="p-sub">{t("landing.week.journal.sub")}</span>
              </div>
              <div className="tl-list">
                <Hot id="trade" className="xp-hot-row" label={`${ta("landing.explore.trade.title")}: ${ta("common.xauusd.buy.99fd3f2e")}`}>
                  {row(1, "common.xauusd.buy.99fd3f2e", "09:42", "235", <><span className="tl-tag">{"FVG"}</span>{early}</>)}
                </Hot>
                {row(2, "common.eurusd.sell.e06773a4", "11:07", "-84", <span className="tl-tag bad">{t("common.revenge.15fd530d")}</span>)}
                {row(3, "common.gbpjpy.buy.dc98793b", "14:30", "112", early)}
                {row(4, "common.us30.sell.61d269c4", "16:55", "48", early)}
                {row(5, "common.xauusd.buy.99fd3f2e", "19:12", "96", early)}
              </div>
            </div>
            <div className="xp-col">
              <Hot id="sync" className="db-panel xp-p xp-sync" label={ta("landing.explore.sync.title")}>
                <span className="xp-sync-top"><span className="pulse-dot" /><b>{t("landing.explore.sync.label")}</b></span>
                <span className="xp-sync-sub">{t("landing.explore.sec.password")}{" · "}{t("landing.explore.sec.readonly")}</span>
              </Hot>
              <div className="db-panel xp-p xp-net">
                <span className="xp-net-l">{t("landing.explore.net")}</span>
                <b className="xp-net-v">{money("407")}</b>
                <span className="xp-net-sub">{t("landing.explore.net.sub")}</span>
              </div>
              <Hot id="gauge" className="db-panel xp-p xg-panel" label={ta("landing.explore.gauge.title")}>
                <span className="p-head">
                  <b>{t("landing.week.exit.title")}</b>
                  <span className="p-sub">{t("landing.week.exit.sub")}</span>
                </span>
                <span className="xg xg-one">{gauge(1, "landing.week.w1", "0.8", 40)}</span>
              </Hot>
            </div>
          </div>
          <Card id="trade" l={l} title={<>{t("common.xauusd.buy.99fd3f2e")}<span className="xp-card-when">{t("landing.week.d1")}{" "}{f("time", "09:42", undefined)}</span></>}>
            <div className="xp-kvs">
              {kv("landing.explore.trade.entry", d("4,312.40"))}
              {kv("landing.explore.trade.exit", d("4,317.10"))}
              {kv("landing.explore.trade.stop", d("4,308.40"))}
              {kv("landing.explore.trade.target", d("4,318.40"))}
              {kv("landing.explore.trade.size", t("landing.explore.trade.lots"))}
              {kv("landing.explore.trade.result", <span className="xp-up">{money("235")}{" · "}<bdi dir="ltr">{"1.2R"}</bdi></span>)}
            </div>
            <p className="xp-card-note">{early}<span>{t("landing.explore.trade.note")}</span></p>
          </Card>
          <Card id="sync" l={l} title={t("landing.explore.sync.title")}>
            <p>{t("landing.explore.sync.body")}</p>
          </Card>
          <Card id="gauge" l={l} title={t("landing.explore.gauge.title")}>
            <p>{t("landing.explore.gauge.body")}</p>
          </Card>
        </>
      ),
    },
    {
      id: "coach", num: "02", tint: "ai",
      icon: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />,
      ui: (
        <>
          <div className="xp-grid">
            <div className="xp-col">
            <Hot id="pattern" className="db-panel xp-p xp-pattern" label={ta("landing.explore.pattern.title")}>
              <span className="p-head">
                <b>{t("landing.explore.pattern.head")}</b>
                <span className="p-sub">{t("landing.week.journal.sub")}</span>
              </span>
              <span className="tl-list">
                {row(3, "common.gbpjpy.buy.dc98793b", "14:30", "112", early, R("0.7"))}
                {row(4, "common.us30.sell.61d269c4", "16:55", "48", early, R("0.6"))}
                {row(5, "common.xauusd.buy.99fd3f2e", "19:12", "96", early, R("0.7"))}
              </span>
            </Hot>
            <div className="db-panel xp-p xp-psy">
              <div className="p-head">
                <b>{t("common.trading.psychology.b9457435")}</b>
                <span className="p-sub">{t("common.based.on.last.50.trades.10af7ce2")}</span>
              </div>
              <div className="psy-bars">
                {([["common.patience.discipline.fb67fd0a", 82], ["common.plan.compliance.trading.fb7b17b6", 74], ["common.emotional.control.c1483690", 68], ["common.destructive.behavior.overtrading.5f917d7a", 18]] as const).map(([k, v]) => (
                  <div className="psy-row" key={k}>
                    <div className="psy-top"><b>{t(k)}</b><span>{f("percent", String(v / 100), { maximumFractionDigits: 0 })}</span></div>
                    <div className="psy-track"><i className={v < 30 ? "psy-bad" : undefined} data-w={v} /></div>
                  </div>
                ))}
              </div>
            </div>
            </div>
            <div className="xp-col">
              <Hot id="coachcard" className="ai-insight xp-coachcard" label={ta("landing.explore.coachcard.title")}>
                <svg fill="none" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="#e9c45c" /></svg>
                <span>
                  <b className="ai-insight-lead">{t("common.ai.coach.4d4ff617")}</b>{" "}
                  <span>{t("common.in.the.last.3.trades.early.profit.3df14bce")}</span>
                </span>
              </Hot>
              <Hot id="next" className="db-panel xp-p xg-panel" label={ta("landing.explore.next.title")}>
                <span className="p-head">
                  <b>{t("landing.week.exit.title")}</b>
                  <span className="p-sub">{t("landing.week.exit.sub")}</span>
                </span>
                <span className="xg">
                  {gauge(1, "landing.week.w1", "0.8", 40)}
                  {gauge(2, "landing.tour.ch5.label", "1.3", 65)}
                </span>
              </Hot>
            </div>
          </div>
          <Card id="pattern" l={l} title={t("landing.explore.pattern.title")}>
            <p>{t("landing.explore.pattern.body")}</p>
          </Card>
          <Card id="coachcard" l={l} title={t("landing.explore.coachcard.title")}>
            <p>{t("landing.story.ch3.body")}</p>
          </Card>
          <Card id="next" l={l} title={t("landing.explore.next.title")}>
            <p>{t("landing.explore.next.body")}</p>
          </Card>
        </>
      ),
    },
    {
      id: "security", num: "03", tint: "vault",
      icon: <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z" />,
      ui: (
        <>
          <div className="xp-grid">
            <div className="xp-col">
              <Hot id="lock" className="db-panel xp-p xp-lock" label={ta("landing.security.aes.title")}>
                <span className="thread-vault">
                  <span className="tv-head">
                    <svg fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <rect height="10" rx="2.5" stroke="currentColor" strokeWidth="1.7" width="16" x="4" y="10" />
                      <path className="tv-shackle" d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.7" />
                    </svg>
                    <span className="tv-state tv-state-done">{t("landing.tour.thread.encrypted")}</span>
                    <span className="tv-algo">{d("AES-256-GCM")}</span>
                  </span>
                  <span className="tv-fields">
                    <span className="tv-f"><code className="tv-cipher">{"q7Rk2vXe9TbN0wLc"}</code></span>
                    <span className="tv-f"><code className="tv-cipher">{"Zf41uHs8Pa"}</code></span>
                    <span className="tv-f"><code className="tv-cipher">{"c3Jm0Q=="}</code></span>
                  </span>
                </span>
              </Hot>
              <div className="db-panel xp-p xp-perms">
                {([["read", true], ["trade", false], ["withdraw", false]] as const).map(([k, ok]) => (
                  <div className={`xp-perm ${ok ? "ok" : "no"}`} key={k}>
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{ok ? <path d="M6 12.5l4 4 8-9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />}</svg>
                    <span>{t(`landing.explore.sec.perm.${k}`)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="xp-col">
              <Hot id="password" className="db-panel xp-p xp-pass" label={ta("landing.security.readonly.title")}>
                <span className="xp-pass-l">{t("landing.explore.sec.password")}</span>
                <span className="xp-pass-v"><span className="xp-dots" aria-hidden="true">{"••••••••••"}</span><span className="db-pill ok">{t("landing.explore.sec.readonly")}</span></span>
              </Hot>
              <div className="db-panel xp-p xp-acct">
                <span className="xp-acct-l"><span className="pulse-dot" /><b>{t("landing.explore.sec.account")}</b></span>
                <Hot id="revoke" className="xp-revoke" label={ta("landing.security.revoke.title")}>
                  <span>{t("landing.explore.sec.revoke")}</span>
                </Hot>
              </div>
            </div>
          </div>
          <Card id="lock" l={l} title={t("landing.security.aes.title")}>
            <p>{t("landing.security.aes.body")}</p>
          </Card>
          <Card id="password" l={l} title={t("landing.security.readonly.title")}>
            <p>{t("landing.security.readonly.body")}</p>
          </Card>
          <Card id="revoke" l={l} title={t("landing.security.revoke.title")}>
            <p>{t("landing.security.revoke.body")}</p>
          </Card>
        </>
      ),
    },
  ];

  return (
    <section className="xp-sec" id="explore" aria-label={ta("landing.explore.aria")}>
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">{t("landing.explore.eyebrow")}</span>{" "}
          <h2 className="sec-title"><span>{t("landing.explore.title.a")}</span>{" "}<span className="gold">{t("landing.explore.title.b")}</span></h2>{" "}
          <p className="sec-sub">{t("landing.explore.sub")}</p>
        </div>
        <div className="xp" data-xp="" data-state="overview">
          <div className="xp-view" data-xp-view="">
            <i className="xp-floor" aria-hidden="true" />
            <div className="xp-bar">
              <button type="button" className="xp-exit" data-xp-exit="">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{t("landing.explore.exit")}</span>
              </button>
              <span className="xp-crumb" aria-live="polite">
                {mods.map((m) => <span data-crumb={m.id} key={m.id}>{t(`landing.explore.${m.id}.name`)}</span>)}
              </span>
              <span className="tour-sample xp-sample">{t("landing.tour.sample")}</span>
            </div>
            <div className="xp-world" data-xp-world="">
              {mods.map((m, i) => (
                <article className="xp-mod" data-mod={m.id} data-i={i} data-tint={m.tint} key={m.id} aria-label={ta(`landing.explore.${m.id}.name`)}>
                  <div className="xp-lift">
                    <div className="xp-ui" data-xp-ui="" tabIndex={-1} aria-label={ta(`landing.explore.${m.id}.name`)} inert>
                      <div className="xp-chrome" aria-hidden="true">
                        <span className="db-dots"><i /><i /><i /></span>
                        <span className="xp-url">{`app.velora.io/${m.id}`}</span>
                      </div>
                      {m.ui}
                    </div>
                    <div className="xp-door" aria-hidden="true">
                      <span className="xp-door-glass" />
                      <span className="xp-door-label">
                        <span className="xp-door-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{m.icon}</svg>
                        </span>
                        <span className="xp-door-text">
                          <span className="xp-door-num">{d(m.num)}</span>
                          <b>{t(`landing.explore.${m.id}.name`)}</b>
                          <span>{t(`landing.explore.${m.id}.line`)}</span>
                        </span>
                        <span className="xp-door-go">{t("landing.explore.enter")}
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </span>
                      </span>
                    </div>
                    <button type="button" className="xp-enter" data-xp-enter={i} aria-label={`${ta("landing.explore.enter")}: ${ta(`landing.explore.${m.id}.name`)}. ${ta(`landing.explore.${m.id}.line`)}`} />
                  </div>
                </article>
              ))}
            </div>
            <div className="xp-foot">
              <span className="xp-hint xp-hint-drag">{t("landing.explore.hint.drag")}</span>
              <span className="xp-hint xp-hint-click">{t("landing.explore.hint.click")}</span>
              <span className="xp-hint xp-hint-swipe">{t("landing.explore.hint.swipe")}</span>
              <span className="xp-hint xp-hint-inside">{t("landing.explore.hint.inside")}</span>
              <span className="xp-dots-nav">
                {mods.map((m, i) => (
                  <button type="button" className="xp-dot" data-xp-dot={i} key={m.id} aria-label={ta(`landing.explore.${m.id}.name`)}><i /></button>
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
