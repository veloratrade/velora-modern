// 3D product tour (design/landing-ui-3d): chapter captions + chapter rail that sit on a
// dark scrim beside the real dashboard while LandingDepth moves the camera between its
// panels. Copy comes only from the catalogs (landing + landing-interactive).
import type { ReactNode } from "react";
import type { LandingI18n } from "../landingI18n";

interface Chapter {
  focus: string;
  tint: string;
  num: string;
  label: string;
  title: ReactNode;
  body: ReactNode;
  cta?: boolean;
}

export function TourCaptions({ l }: { l: LandingI18n }) {
  const { t, d, href } = l;
  // One sample week, told across the five chapters (all numbers are sample data).
  const story = (n: number) => ({ title: t(`landing.story.ch${n}.title`), body: t(`landing.story.ch${n}.body`) });
  const chapters: Chapter[] = [
    { focus: "journal", tint: "sync", num: "01", label: "landing.tour.ch1.label", ...story(1) },
    { focus: "analytics", tint: "gold", num: "02", label: "landing.tour.ch2.label", ...story(2) },
    { focus: "coach", tint: "ai", num: "03", label: "landing.tour.ch3.label", ...story(3) },
    { focus: "security", tint: "vault", num: "04", label: "landing.tour.ch4.label", ...story(4) },
    { focus: "growth", tint: "growth", num: "05", label: "landing.tour.ch5.label", ...story(5), cta: true },
  ];
  const total = d(String(chapters.length).padStart(2, "0"));
  return (
    <>
      <div className="tour-caps">
        {chapters.map((c, i) => (
          <article className="tour-cap" data-step={i + 1} data-focus={c.focus} data-tint={c.tint} key={c.focus}>
            <span className="tour-cap-ghost" aria-hidden="true">{d(c.num)}</span>
            <div className="tour-cap-kicker tour-cap-line">
              <span className="tour-cap-num">{d(c.num)}</span>
              <span className="tour-cap-of" aria-hidden="true">{total}</span>
              <span className="tour-cap-rule" aria-hidden="true" />
              <span className="tour-cap-label">{t(c.label)}</span>
            </div>
            <h3 className="tour-cap-title tour-cap-line">{c.title}</h3>
            <p className="tour-cap-body tour-cap-line">{c.body}</p>
            {c.cta ? (
              <a className="btn btn-gold tour-cap-cta tour-cap-line" data-magnetic="" href={href("/register")}>
                <span>{t("common.start.free.7af5f589")}</span>
              </a>
            ) : null}
          </article>
        ))}
      </div>
      <nav className="tour-rail" aria-label={l.ta("landing.tour.aria")}>
        {chapters.map((c, i) => (
          <button type="button" className="tour-dot" data-go={i + 1} data-tint={c.tint} key={c.focus}>
            <span className="tour-dot-num">{d(c.num)}</span>
            <span className="tour-dot-label">{t(c.label)}</span>
            <span className="tour-dot-bar" aria-hidden="true"><i /></span>
          </button>
        ))}
      </nav>
    </>
  );
}
