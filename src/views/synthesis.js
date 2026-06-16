import { h } from "../util.js";
import { PERSONALITIES } from "../data/personalities.js";
import { SPREADS } from "../data/spreads.js";
import { drawnSummary, readingTitle } from "./complete.js";

// Loading state shown while the synthesis call is in flight.
export function SynthesisView(state) {
  const p = PERSONALITIES[state.personality];
  const sp = SPREADS[state.spread];
  const wrap = h("div", { class: "screen screen--narrow" });

  wrap.append(
    readingTitle(p, sp),
    drawnSummary(state),
    h("div", { class: "weaving" },
      h("div", { class: "weaving__mark" }, "✦"),
      h("div", { class: "weaving__text" }, "Weaving the synthesis…"),
    ),
  );
  return wrap;
}
