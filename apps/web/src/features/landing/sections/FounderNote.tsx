// Copy pass (2026-12-23): "why we built VELORA", a short note from the founder.
// The catalog holds a DRAFT with placeholders in [brackets] for the owner to edit; while
// any placeholder remains, nothing renders, so an unfinished draft can never ship.
import type { LandingI18n } from "../landingI18n";

export function FounderNote({ l }: { l: LandingI18n }) {
  const { t, ta } = l;
  const draft = [ta("landing.founder.title"), ta("landing.founder.note"), ta("landing.founder.signature")].join(" ");
  if (/\[[^\]]*\]/.test(draft)) return null;
  return (
    <section className="sec-pt-30" id="founder">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">{t("landing.founder.eyebrow")}</span>
          <h2 className="sec-title">{t("landing.founder.title")}</h2>
          <p className="sec-sub">{t("landing.founder.note")}</p>
          <p className="sec-sub"><b>{t("landing.founder.signature")}</b></p>
        </div>
      </div>
    </section>
  );
}
