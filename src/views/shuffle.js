import { h, ROMAN } from "../util.js";
import { ReadingHeader } from "./components.js";
import { PERSONALITIES } from "../data/personalities.js";
import { SPREADS } from "../data/spreads.js";

export function ShuffleView(state, actions) {
  const p = PERSONALITIES[state.personality];
  const sp = SPREADS[state.spread];
  const wrap = h("div", { class: "screen screen--narrow" });

  const positions = h("div", { class: "spread-list" },
    h("div", { class: "section__label" }, "Your spread"),
    sp.positions.map((pos, i) =>
      h("div", { class: "spread-list__row" },
        h("span", { class: "spread-list__num" }, ROMAN[i + 1]),
        h("div", null,
          h("span", { class: "spread-list__name" }, pos.name),
          h("span", { class: "spread-list__desc" }, ` — ${pos.description}`),
        ),
      ),
    ),
  );

  const textarea = h("textarea", {
    class: "field field--area",
    placeholder: "Share as much or as little as you like…",
    rows: "3",
  }, state.openingContext);
  textarea.addEventListener("input", (e) => { state.openingContext = e.target.value; });

  wrap.append(
    ReadingHeader({ p, sp, posIndex: 0 }),
    h("div", { class: "intro-card" },
      h("div", { class: "intro-card__mark" }, "✦"),
      h("div", { class: "intro-card__quote" }, `“${p.intro}”`),
      h("div", { class: "intro-card__attr" }, `— ${p.name}`),
    ),
    positions,
    h("div", { class: "opening-q" },
      h("div", { class: "opening-q__prompt" }, p.openingQuestion),
      textarea,
    ),
    h("button", { class: "btn btn--ghost", onClick: () => actions.startReading() },
      "I'm Ready — Begin"),
  );

  return wrap;
}
