// GENERATED ONCE from Legacy localized/en/index.html @edede31 by /tmp/conv/convert.py,
// then maintained by hand. Class names / structure are the visual contract (KEEP THE LOOK);
// all copy comes from the fa/en catalogs via t()/ta(); numbers via f(); literal text via d().
// Copy pass (2026-12-23): customer-facing "live now / next / later" instead of internal
// phases and week numbers. The full roadmap data files are untouched.
import type { LandingI18n } from "../landingI18n";

const NODES = [
  { stage: "now", ver: "v0.1", id: "core", done: true },
  { stage: "next", ver: "v0.2", id: "sync" },
  { stage: "next", ver: "v1.0", id: "coach" },
  { stage: "later", ver: "v2.0", id: "mobile" },
  { stage: "later", ver: "v2.5", id: "b2b" },
  { stage: "later", ver: "v3.0", id: "api" },
] as const;

export function Roadmap({ l }: { l: LandingI18n }) {
  const { t, d } = l;
  return (
    <>
      <section className="sec-pt-30" id="roadmap">
        {" "}
        <div className="wrap">
          {" "}
          <div className="sec-head reveal">
            {" "}
            <span className="eyebrow">{t("common.roadmap.44b96602")}</span>
            {" "}
            <h2 className="sec-title">
              <span>{t("landing.roadmap.title.prefix")}</span>
              {" "}
              <span className="gold">{t("landing.roadmap.title.gold")}</span>
            </h2>
            {" "}
            <p className="sec-sub">{t("landing.roadmap.sub")}</p>
            {" "}
          </div>
          {" "}
          <div className="road">
            {" "}
            <div className="road-line" />
            {" "}
            <div className="road-grid grid-stagger" data-depth="fan">
              {NODES.map((n) => (
                <div className="road-node reveal" key={n.id}>
                  <span className="phase">{t(`landing.roadmap.stage.${n.stage}`)}</span>
                  {" "}
                  <div className={"done" in n && n.done ? "dot done" : "dot"} />
                  {" "}
                  <b>{t(`landing.roadmap.${n.id}.title`)}</b>
                  {" "}
                  <span className="ver">{d(n.ver)}</span>
                  {" "}
                  <p>{t(`landing.roadmap.${n.id}.body`)}</p>
                </div>
              ))}
            </div>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
      </section>
    </>
  );
}
