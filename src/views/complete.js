import { h, ROMAN } from "../util.js";
import { PERSONALITIES } from "../data/personalities.js";
import { SPREADS } from "../data/spreads.js";

export function readingTitle(p, sp) {
  return h("div", { class: "final-head" },
    h("div", { class: "final-head__mark" }, "✦"),
    h("h2", { class: "final-head__title" }, "The Full Reading"),
    h("div", { class: "final-head__sub" }, `${p.name} · ${sp.name}`),
  );
}

export function drawnSummary(state) {
  return h("div", { class: "summary" },
    state.drawn.map((d, i) =>
      h("div", { class: "summary__row" },
        h("span", { class: "summary__num" }, ROMAN[i + 1]),
        h("div", { class: "summary__card" },
          h("span", { class: "summary__name" }, `${d.reversed ? "⤓ " : ""}${d.card}`),
          h("span", { class: "summary__pos" }, ` · ${d.position}`),
        ),
      ),
    ),
  );
}

export function CompleteView(state, actions) {
  const p = PERSONALITIES[state.personality];
  const sp = SPREADS[state.spread];
  const wrap = h("div", { class: "screen screen--narrow" });

  wrap.append(readingTitle(p, sp), drawnSummary(state));

  if (state.synthesis) {
    wrap.append(
      h("div", { class: "interpretation interpretation--synthesis" },
        h("div", { class: "interpretation__attr" }, `Synthesis · ${p.name}`),
        h("div", { class: "interpretation__body" }, state.synthesis),
      ),
    );
  }

  wrap.append(
    h("button", { class: "btn btn--ghost-quiet", onClick: () => actions.reset() },
      "Begin a New Reading"),
  );

  return wrap;
}
