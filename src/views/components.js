import { h, ROMAN } from "../util.js";

// The signature design element: a portrait card-shaped slot with a big Roman
// numeral watermark. Shows the position description when empty; fills with the
// card name + orientation once selected.
export function GhostCard({ posName, posIndex, posDescription, cardName, isReversed, filled }) {
  return h("div", { class: `ghost-card${filled ? " ghost-card--filled" : ""}` },
    h("div", { class: "ghost-card__numeral", "aria-hidden": "true" }, ROMAN[posIndex + 1]),
    h("div", { class: "ghost-card__label" }, `${ROMAN[posIndex + 1]} · ${posName}`),
    filled
      ? h("div", null,
          h("div", { class: "ghost-card__name" }, `${isReversed ? "⤓ " : ""}${cardName}`),
          h("div", { class: "ghost-card__orient" }, isReversed ? "Reversed" : "Upright"),
        )
      : h("div", { class: "ghost-card__desc" }, posDescription),
  );
}

export function ReadingHeader({ p, sp, posIndex }) {
  const pct = Math.round((posIndex / sp.positions.length) * 100);
  return h("div", { class: "reading-header" },
    h("div", null,
      h("div", { class: "reading-header__name" }, p.name),
      h("div", { class: "reading-header__spread" }, sp.name),
    ),
    h("div", { class: "reading-header__progress" },
      h("div", { class: "reading-header__count" }, `${posIndex + 1} of ${sp.positions.length}`),
      h("div", { class: "progress-track" },
        h("div", { class: "progress-fill", style: { width: `${pct}%` } }),
      ),
    ),
  );
}
