import "./style.css";
import { clear } from "./util.js";
import { showToast } from "./toast.js";
import { SPREADS } from "./data/spreads.js";
import { PERSONALITIES, SYNTHESIS_PROMPT } from "./data/personalities.js";
import { callReader } from "./api/reading.js";
import { getSession, sendOtp, verifyOtp, signOut, onAuthChange } from "./auth/auth.js";
import {
  createReading, saveProgress, completeReading, getActiveReading,
} from "./db/readings.js";

import { AuthView } from "./views/auth.js";
import { SetupView } from "./views/setup.js";
import { ShuffleView } from "./views/shuffle.js";
import { ReadingView } from "./views/reading.js";
import { RespondingView } from "./views/responding.js";
import { SynthesisView } from "./views/synthesis.js";
import { CompleteView } from "./views/complete.js";

// ─── State ────────────────────────────────────────────────────────────────
function freshReadingState() {
  return {
    personality: null,
    spread: null,
    posIndex: 0,
    drawn: [],          // [{ card, reversed, position, interpretation }]
    messages: [],       // Anthropic-compatible conversation
    selectedCard: null,
    reversed: false,
    filterSuit: "All",
    search: "",
    preContext: "",
    userReply: "",
    openingContext: "",
    interpretation: "",
    synthesis: "",
    readingId: null,
    loading: false,
    creating: false,
  };
}

const state = {
  phase: "auth",       // auth | setup | shuffle | reading | responding | synthesis | complete
  user: null,
  auth: { step: "email", email: "", token: "", sending: false, verifying: false },
  ...freshReadingState(),
};

// ─── Router ─────────────────────────────────────────────────────────────────
const root = document.getElementById("app");

const VIEWS = {
  auth: AuthView,
  setup: SetupView,
  shuffle: ShuffleView,
  reading: ReadingView,
  responding: RespondingView,
  synthesis: SynthesisView,
  complete: CompleteView,
};

function render() {
  const view = VIEWS[state.phase] ?? SetupView;
  clear(root);
  root.append(view(state, actions));
}

// ─── Actions ──────────────────────────────────────────────────────────────
const actions = {
  // Auth
  async sendCode(email) {
    if (!email) { showToast("Enter your email", "error"); return; }
    state.auth.email = email;
    state.auth.sending = true; render();
    try {
      await sendOtp(email);
      state.auth.step = "code";
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      state.auth.sending = false; render();
    }
  },

  async verifyCode(token) {
    if (!token) { showToast("Enter the code", "error"); return; }
    state.auth.verifying = true; render();
    try {
      const session = await verifyOtp(state.auth.email, token);
      // onAuthChange handles entering the app.
      if (!session) showToast("Could not verify. Try again.", "error");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      state.auth.verifying = false; render();
    }
  },

  backToEmail() {
    state.auth.step = "email";
    state.auth.token = "";
    render();
  },

  async signOut() {
    try { await signOut(); } catch (err) { showToast(err.message, "error"); }
  },

  // Setup
  chooseReader(key) { state.personality = key; render(); },
  chooseSpread(key) { state.spread = key; render(); },

  async begin() {
    if (!state.personality || !state.spread) {
      showToast("Choose a reader and spread to begin", "error");
      return;
    }
    state.creating = true; render();
    try {
      const row = await createReading({
        userId: state.user.id,
        personality: state.personality,
        spread: state.spread,
      });
      state.readingId = row.id;
      state.phase = "shuffle";
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      state.creating = false; render();
    }
  },

  startReading() {
    state.phase = "reading";
    render();
  },

  // Reading
  selectCard(name) { state.selectedCard = name; state.reversed = false; render(); },
  setReversed(v) { state.reversed = v; render(); },
  setFilter(f) { state.filterSuit = f; render(); },
  setSearch(s) { state.search = s; render(); },

  async interpretCard() {
    if (!state.selectedCard) { showToast("Choose a card to continue", "error"); return; }
    const sp = SPREADS[state.spread];
    const p = PERSONALITIES[state.personality];
    const pos = sp.positions[state.posIndex];

    const isFirst = state.drawn.length === 0;
    const opening = isFirst && state.openingContext.trim()
      ? `Before we begin, I want to share what's on my mind: ${state.openingContext.trim()}\n\n`
      : "";
    const cardMsg = `${opening}${state.reversed ? "Reversed " : ""}${state.selectedCard} — ${pos.name}` +
      (state.preContext.trim() ? `\n\nAs I placed this card: ${state.preContext.trim()}` : "");

    const newMessages = [...state.messages, { role: "user", content: cardMsg }];
    state.loading = true; render();

    try {
      const text = await callReader(newMessages, p.systemPrompt(sp.name, sp.positions));
      state.interpretation = text;
      state.messages = [...newMessages, { role: "assistant", content: text }];
      state.drawn = [...state.drawn, {
        card: state.selectedCard,
        reversed: state.reversed,
        position: pos.name,
        interpretation: text,
      }];
      state.phase = "responding";

      // Save on every turn — a refresh resumes here.
      saveProgress(state.readingId, {
        messages: state.messages,
        drawnCards: state.drawn,
        openingContext: state.openingContext,
      }).catch((e) => showToast(`Save failed: ${e.message}`, "error"));
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      state.loading = false; render();
      scrollTop();
    }
  },

  async advance() {
    const sp = SPREADS[state.spread];
    const p = PERSONALITIES[state.personality];
    const isLast = state.posIndex >= sp.positions.length - 1;

    // Append the user's reply if they wrote one (no empty messages).
    if (state.userReply.trim()) {
      state.messages = [...state.messages, { role: "user", content: state.userReply.trim() }];
    }
    state.userReply = "";
    state.selectedCard = null;
    state.reversed = false;
    state.search = "";
    state.filterSuit = "All";
    state.preContext = "";
    state.interpretation = "";

    if (!isLast) {
      state.posIndex += 1;
      state.phase = "reading";
      // Persist the appended reply before moving on.
      saveProgress(state.readingId, { messages: state.messages, drawnCards: state.drawn })
        .catch((e) => showToast(`Save failed: ${e.message}`, "error"));
      render();
      scrollTop();
      return;
    }

    // Final synthesis.
    state.phase = "synthesis";
    state.loading = true;
    render();

    const synthMessages = [...state.messages, { role: "user", content: SYNTHESIS_PROMPT }];
    try {
      const text = await callReader(synthMessages, p.systemPrompt(sp.name, sp.positions));
      state.synthesis = text;
      await completeReading(state.readingId, {
        messages: state.messages,
        drawnCards: state.drawn,
        synthesis: text,
      });
    } catch (err) {
      showToast(err.message, "error");
      state.synthesis = "The synthesis could not be completed. Please try again.";
    } finally {
      state.loading = false;
      state.phase = "complete";
      render();
      scrollTop();
    }
  },

  reset() {
    Object.assign(state, freshReadingState());
    state.phase = "setup";
    render();
    scrollTop();
  },
};

function scrollTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ─── Boot & auth gating ──────────────────────────────────────────────────
async function enterApp(session) {
  state.user = session.user;
  // Resume an unfinished reading if one exists.
  try {
    const active = await getActiveReading(session.user.id);
    if (active) {
      hydrateFrom(active);
      render();
      return;
    }
  } catch (err) {
    showToast(`Could not load saved reading: ${err.message}`, "error");
  }
  Object.assign(state, freshReadingState());
  state.phase = "setup";
  render();
}

function hydrateFrom(row) {
  Object.assign(state, freshReadingState());
  state.readingId = row.id;
  state.personality = row.personality;
  state.spread = row.spread;
  state.openingContext = row.opening_context ?? "";
  state.messages = Array.isArray(row.messages) ? row.messages : [];
  state.drawn = Array.isArray(row.drawn_cards) ? row.drawn_cards : [];

  const total = SPREADS[state.spread]?.positions.length ?? 0;
  if (state.drawn.length === 0) {
    state.phase = "shuffle";
  } else if (state.drawn.length >= total) {
    // All cards laid but synthesis not finished — let them complete it.
    state.posIndex = total - 1;
    state.interpretation = state.drawn[state.drawn.length - 1]?.interpretation ?? "";
    state.phase = "responding";
  } else {
    state.posIndex = state.drawn.length;
    state.phase = "reading";
  }
}

function showAuth() {
  state.user = null;
  state.phase = "auth";
  state.auth = { step: "email", email: "", token: "", sending: false, verifying: false };
  render();
}

async function boot() {
  try {
    const session = await getSession();
    if (session) await enterApp(session);
    else showAuth();
  } catch (err) {
    showToast(err.message, "error");
    showAuth();
  }

  // React to login/logout from anywhere.
  onAuthChange((session) => {
    if (session && !state.user) enterApp(session);
    else if (!session && state.user) showAuth();
  });
}

boot();
