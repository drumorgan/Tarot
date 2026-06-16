import { h } from "../util.js";
import { ReadingHeader, GhostCard } from "./components.js";
import { PERSONALITIES } from "../data/personalities.js";
import { SPREADS } from "../data/spreads.js";

export function RespondingView(state, actions) {
  const p = PERSONALITIES[state.personality];
  const sp = SPREADS[state.spread];
  const pos = sp.positions[state.posIndex];
  const last = state.drawn[state.drawn.length - 1];
  const isLast = state.posIndex >= sp.positions.length - 1;
  const nextPos = sp.positions[state.posIndex + 1];

  const wrap = h("div", { class: "screen screen--narrow screen--flush" });
  wrap.append(ReadingHeader({ p, sp, posIndex: state.posIndex }));

  if (state.drawn.length > 0) {
    wrap.append(
      h("div", { class: "chips" },
        state.drawn.map((d) =>
          h("div", { class: "chip" },
            `${d.reversed ? "⤓ " : ""}${d.card}`,
            h("span", { class: "chip__pos" }, ` · ${d.position}`),
          ),
        ),
      ),
    );
  }

  wrap.append(GhostCard({
    posName: pos.name,
    posIndex: state.posIndex,
    cardName: last?.card,
    isReversed: last?.reversed,
    filled: true,
  }));

  // Interpretation — pre-wrap preserves the AI's paragraph breaks.
  wrap.append(
    h("div", { class: "interpretation" },
      h("div", { class: "interpretation__attr" }, p.name),
      h("div", { class: "interpretation__body" }, state.interpretation),
    ),
  );

  const reply = h("textarea", {
    class: "field field--area",
    placeholder: "Share what resonates, correct what doesn't, or simply continue…",
    rows: "3",
  }, state.userReply);
  reply.addEventListener("input", (e) => { state.userReply = e.target.value; });

  wrap.append(
    h("div", { class: "response" },
      h("div", { class: "section__label" }, "Your response — optional"),
      reply,
      h("button", {
        class: "btn btn--primary",
        disabled: state.loading,
        onClick: () => actions.advance(),
      }, isLast ? "Complete the Reading ✦" : `Next: ${nextPos.name} →`),
    ),
  );

  return wrap;
}
