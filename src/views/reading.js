import { h } from "../util.js";
import { ReadingHeader, GhostCard } from "./components.js";
import { PERSONALITIES } from "../data/personalities.js";
import { SPREADS } from "../data/spreads.js";
import { ALL_CARDS } from "../data/cards.js";

const SUIT_FILTERS = ["All", "Major", "Wands", "Cups", "Swords", "Pentacles"];

export function ReadingView(state, actions) {
  const p = PERSONALITIES[state.personality];
  const sp = SPREADS[state.spread];
  const pos = sp.positions[state.posIndex];
  const wrap = h("div", { class: "screen screen--narrow screen--flush" });

  wrap.append(ReadingHeader({ p, sp, posIndex: state.posIndex }));
  wrap.append(priorChips(state));

  // Ghost card slot
  wrap.append(GhostCard({
    posName: pos.name,
    posIndex: state.posIndex,
    posDescription: pos.description,
    cardName: state.selectedCard,
    isReversed: state.reversed,
    filled: Boolean(state.selectedCard),
  }));

  // Optional per-card context
  const pre = h("textarea", {
    class: "field field--area field--quiet",
    placeholder: "Anything on your mind as you lay this card? (optional)",
    rows: "2",
  }, state.preContext);
  pre.addEventListener("input", (e) => { state.preContext = e.target.value; });
  wrap.append(pre);

  // Card picker
  wrap.append(cardPicker(state, actions));

  // Read button
  wrap.append(
    h("button", {
      class: "btn btn--primary",
      disabled: !state.selectedCard || state.loading,
      onClick: () => actions.interpretCard(),
    }, state.loading ? "Reading the cards…" : `Read the ${pos.name}`),
  );

  return wrap;
}

function priorChips(state) {
  if (state.drawn.length === 0) return null;
  return h("div", { class: "chips" },
    state.drawn.map((d) =>
      h("div", { class: "chip" },
        `${d.reversed ? "⤓ " : ""}${d.card}`,
        h("span", { class: "chip__pos" }, ` · ${d.position}`),
      ),
    ),
  );
}

function cardPicker(state, actions) {
  const used = new Set(state.drawn.map((d) => d.card));
  const term = state.search.toLowerCase();
  const filtered = ALL_CARDS.filter((c) => {
    const suitOk = state.filterSuit === "All" || c.suit === state.filterSuit;
    const searchOk = c.name.toLowerCase().includes(term);
    return suitOk && searchOk && !used.has(c.name);
  });

  const filters = h("div", { class: "suit-filters" },
    SUIT_FILTERS.map((f) =>
      h("button", {
        class: `pill${state.filterSuit === f ? " pill--active" : ""}`,
        onClick: () => actions.setFilter(f),
      }, f),
    ),
  );

  const search = h("input", {
    type: "text",
    class: "field field--search",
    placeholder: "Search cards…",
    value: state.search,
  });
  search.addEventListener("input", (e) => actions.setSearch(e.target.value));

  const list = h("div", { class: "card-list" },
    filtered.length === 0
      ? h("div", { class: "card-list__empty" }, "No cards match")
      : filtered.map((card) =>
          h("button", {
            class: `card-row${state.selectedCard === card.name ? " card-row--active" : ""}`,
            onClick: () => actions.selectCard(card.name),
          },
            h("span", null, card.name),
            card.suit !== "Major" ? h("span", { class: "card-row__suit" }, card.suit) : null,
          ),
        ),
  );

  const panel = h("div", { class: "picker" },
    h("div", { class: "section__label" }, "Which card did you lay?"),
    filters, search, list,
  );

  if (state.selectedCard) {
    panel.append(
      h("div", { class: "orient" },
        h("button", {
          class: `orient__btn orient__btn--up${!state.reversed ? " is-on" : ""}`,
          onClick: () => actions.setReversed(false),
        }, "↑ Upright"),
        h("button", {
          class: `orient__btn orient__btn--rev${state.reversed ? " is-on" : ""}`,
          onClick: () => actions.setReversed(true),
        }, "⤓ Reversed"),
      ),
    );
  }

  return panel;
}
