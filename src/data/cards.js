// All 78 tarot cards. Each: { name, suit }. "Major" suit marks the Major Arcana.

export const MAJOR_ARCANA = [
  "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor",
  "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit",
  "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance",
  "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World",
];

export const SUITS = ["Wands", "Cups", "Swords", "Pentacles"];

export const RANKS = [
  "Ace", "Two", "Three", "Four", "Five", "Six", "Seven",
  "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King",
];

export const ALL_CARDS = [
  ...MAJOR_ARCANA.map((name) => ({ name, suit: "Major" })),
  ...SUITS.flatMap((suit) => RANKS.map((rank) => ({ name: `${rank} of ${suit}`, suit }))),
];
