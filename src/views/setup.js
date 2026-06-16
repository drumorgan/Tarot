import { h } from "../util.js";
import { PERSONALITIES } from "../data/personalities.js";
import { SPREADS } from "../data/spreads.js";

export function SetupView(state, actions) {
  const wrap = h("div", { class: "screen screen--narrow" });

  wrap.append(
    h("div", { class: "brand" },
      h("div", { class: "brand__eyebrow" }, "GiroVagabondo"),
      h("h1", { class: "brand__title" }, "Tarocchi"),
      h("div", { class: "brand__sub" }, "LAY YOUR OWN CARDS"),
    ),
    h("div", { class: "divider" }, h("span", { class: "divider__mark" }, "✦")),
  );

  // Choose reader
  const readers = h("div", { class: "option-list" });
  for (const [key, per] of Object.entries(PERSONALITIES)) {
    readers.append(
      h("button", {
        class: `option${state.personality === key ? " option--active" : ""}`,
        onClick: () => actions.chooseReader(key),
      },
        h("div", { class: "option__title" }, per.name),
        h("div", { class: "option__eyebrow" }, per.title),
        h("div", { class: "option__desc" }, per.description),
      ),
    );
  }

  // Choose spread
  const spreads = h("div", { class: "option-list" });
  for (const [key, spr] of Object.entries(SPREADS)) {
    spreads.append(
      h("button", {
        class: `option option--row${state.spread === key ? " option--active" : ""}`,
        onClick: () => actions.chooseSpread(key),
      },
        h("div", null,
          h("div", { class: "option__title" }, spr.name),
          h("div", { class: "option__desc" }, spr.subtitle),
        ),
        h("div", { class: "option__count" },
          `${spr.positions.length} ${spr.positions.length === 1 ? "CARD" : "CARDS"}`),
      ),
    );
  }

  const ready = Boolean(state.personality && state.spread);

  wrap.append(
    h("div", { class: "section" },
      h("div", { class: "section__label" }, "Choose Your Reader"), readers),
    h("div", { class: "section" },
      h("div", { class: "section__label" }, "Choose Your Spread"), spreads),
    h("button", {
      class: "btn btn--primary",
      disabled: !ready,
      onClick: () => actions.begin(),
    }, state.creating ? "Preparing…" : "Begin the Reading"),
    h("button", { class: "btn btn--ghost-quiet", onClick: () => actions.signOut() }, "Sign out"),
  );

  return wrap;
}
