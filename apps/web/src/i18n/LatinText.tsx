import { Fragment, type ReactNode } from "react";
import { toLatin } from "./latinDigits";

/**
 * Latin run grammar for rendered copy. It isolates the same digit runs as the Legacy walker
 * (`/([0-9][0-9.,:+\-/%]*)/`, see splitDigitRuns) but extends a run over the Latin letters
 * glued to it, so mixed tokens stay ONE left-to-right unit inside Persian text:
 * "MT4/MT5", "AES-256-GCM", "US30", "v0.1", "-$84". With the bare Legacy grammar the
 * bidi algorithm reordered these inside RTL lines ("MT4/ 5MT", "30US").
 */
const LATIN_RUN = /([A-Za-z$+\-]*[0-9][0-9A-Za-z.,:+\-/%$\u066A]*)/g;
const IS_RUN = /^[A-Za-z$+\-]*[0-9][0-9A-Za-z.,:+\-/%$\u066A]*$/;

/** Renders text with digit/Latin-token isolation (server or client). */
export function latinNodes(value: string): ReactNode {
  const text = toLatin(value);
  const parts = text.split(LATIN_RUN).filter(Boolean);
  if (parts.length === 1 && !/[0-9]/.test(parts[0]!)) return parts[0];
  return parts.map((s, i) =>
    IS_RUN.test(s) ? (
      <span key={i} className="v-latn-num" lang="en" dir="ltr">
        {s}
      </span>
    ) : (
      <Fragment key={i}>{s}</Fragment>
    ),
  );
}
