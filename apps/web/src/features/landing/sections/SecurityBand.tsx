// GENERATED ONCE from Legacy localized/en/index.html @edede31 by /tmp/conv/convert.py,
// then maintained by hand. Class names / structure are the visual contract (KEEP THE LOOK);
// all copy comes from the fa/en catalogs via t()/ta(); numbers via f(); literal text via d().
import type { LandingI18n } from "../landingI18n";

export function SecurityBand({ l }: { l: LandingI18n }) {
  return (
    <>
      <div className="sec-band" id="security">
        <div className="wrap sec-grid grid-stagger" data-depth="fan">
          <SecurityItems l={l} />
        </div>
      </div>
    </>
  );
}

/**
 * The security guarantees exactly as the band renders them. `compact` reuses the same
 * markup inside the 3D product tour's settings panel (first three items, no reveal).
 */
export function SecurityItems({ l, compact = false }: { l: LandingI18n; compact?: boolean }) {
  const { t } = l;
  const cls = compact ? "sec-item sec-item-compact" : "sec-item reveal";
  const items = [
    <div className={cls} key="aes">
      <svg fill="none" viewBox="0 0 24 24">
        <rect height="10" rx="2.5" stroke="#e9c45c" strokeWidth="1.7" width="16" x="4" y="10" />
        <path d="M8 10V7a4 4 0 018 0v3" stroke="#e9c45c" strokeWidth="1.7" />
        <circle cx="12" cy="15" fill="#e9c45c" r="1.8" />
      </svg>
      <div>
        <b>{t("landing.security.aes.title")}</b>
        <span>{t("landing.security.aes.body")}</span>
      </div>
    </div>,
    <div className={cls} key="hmac">
      <svg fill="none" viewBox="0 0 24 24">
        <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z" stroke="#e9c45c" strokeLinejoin="round" strokeWidth="1.7" />
        <path d="M9 12l2 2 4-4" stroke="#e9c45c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      </svg>
      <div>
        <b>{t("landing.security.readonly.title")}</b>
        <span>{t("landing.security.readonly.body")}</span>
      </div>
    </div>,
    <div className={cls} key="jwt">
      <svg fill="none" viewBox="0 0 24 24">
        <path d="M4 18l5-6 4 3 7-9" stroke="#e9c45c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        <path d="M4 6h6M14 18h6" stroke="#e9c45c" strokeLinecap="round" strokeWidth="1.7" />
      </svg>
      <div>
        <b>{t("landing.security.revoke.title")}</b>
        <span>{t("landing.security.revoke.body")}</span>
      </div>
    </div>,
    <div className={cls} key="decimal">
      <svg fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" stroke="#e9c45c" strokeWidth="1.7" />
        <path d="M12 7v5l3.5 3.5" stroke="#e9c45c" strokeLinecap="round" strokeWidth="1.7" />
      </svg>
      <div>
        <b>{t("landing.security.money.title")}</b>
        <span>{t("landing.security.money.body")}</span>
      </div>
    </div>,
  ];
  return <>{compact ? items.slice(0, 3) : items}</>;
}
