// GENERATED ONCE from Legacy localized/en/index.html @edede31 by /tmp/conv/convert.py,
// then maintained by hand. Class names / structure are the visual contract (KEEP THE LOOK);
// all copy comes from the fa/en catalogs via t()/ta(); numbers via f(); literal text via d().
// Copy pass (2026-12-23): an honest table. Roadmap items read "Coming soon" in the VELORA
// column, and the one row where a spreadsheet is better says so.
import type { LandingI18n } from "../landingI18n";

type Cell = "yes" | "no" | "none" | "partial" | "soon" | "limited";

const ROWS: readonly (readonly [string, Cell, Cell, Cell])[] = [
  ["landing.compare.row.autosync", "yes", "no", "none"],
  ["landing.compare.row.live", "yes", "no", "no"],
  ["landing.compare.row.analytics", "yes", "no", "partial"],
  ["landing.compare.row.encryption", "yes", "none", "partial"],
  ["landing.compare.row.coach", "soon", "no", "no"],
  ["landing.compare.row.prop", "soon", "no", "no"],
  ["landing.compare.row.mobile", "soon", "none", "partial"],
  ["landing.compare.row.flex", "limited", "yes", "partial"],
];

export function Compare({ l }: { l: LandingI18n }) {
  const { t } = l;
  const cell = (c: Cell) => {
    switch (c) {
      case "yes": return <span className="y">{"✓"}</span>;
      case "no": return <span className="n">{"✕"}</span>;
      case "none": return <span className="na">{"—"}</span>;
      case "partial": return <span className="y">{t("common.partial.84d2ff85")}</span>;
      case "soon": return <span className="cmp-soon">{t("landing.compare.soon")}</span>;
      case "limited": return <span className="cmp-soon">{t("landing.compare.limited")}</span>;
    }
  };
  return (
    <>
      <section className="sec-pt-20" id="compare">
        {" "}
        <div className="wrap">
          {" "}
          <div className="sec-head reveal">
            {" "}
            <span className="eyebrow">{t("common.comparison.019c65a7")}</span>
            {" "}
            <h2 className="sec-title">
              <span>{t("landing.compare.title.prefix")}</span>
              {" "}
              <span className="gold">{t("landing.compare.title.gold")}</span>
            </h2>
            {" "}
            <p className="sec-sub">{t("common.manual.journaling.and.outdated.tools.record.your.06a48147")}</p>
            {" "}
          </div>
          {" "}
          <div className="cmp-wrap reveal">
            {" "}
            <table className="cmp" data-depth="tilt">
              <thead>
                <tr>
                  <th>{t("common.feature.67428317")}</th>
                  <th className="hot-col">{t("common.velora.2e043621")}</th>
                  <th>{t("common.manual.journal.excel.de8c8ed5")}</th>
                  <th>{t("common.traditional.journals.db23ecd4")}</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([key, v, x, j]) => (
                  <tr key={key}>
                    <td className="fname">{t(key)}</td>
                    <td className="hot-col">{cell(v)}</td>
                    <td>{cell(x)}</td>
                    <td>{cell(j)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {" "}
            <p className="foot-note foot-note-tight">{t("landing.compare.note")}</p>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
      </section>
    </>
  );
}
