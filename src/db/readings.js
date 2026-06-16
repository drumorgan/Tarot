// Persistence. Save on every turn so a refresh or accidental close resumes
// exactly where the querent left off.

import { supabase } from "../supabase.js";

export async function createReading({ userId, personality, spread, openingContext }) {
  const { data, error } = await supabase
    .from("readings")
    .insert({
      user_id: userId,
      personality,
      spread,
      status: "active",
      opening_context: openingContext ?? null,
      messages: [],
      drawn_cards: [],
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// Called after each card interpretation.
export async function saveProgress(id, { messages, drawnCards, openingContext }) {
  const patch = { messages, drawn_cards: drawnCards };
  if (openingContext !== undefined) patch.opening_context = openingContext;
  const { error } = await supabase.from("readings").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
}

// Called once the synthesis is generated.
export async function completeReading(id, { messages, drawnCards, synthesis }) {
  const { error } = await supabase
    .from("readings")
    .update({
      messages,
      drawn_cards: drawnCards,
      synthesis,
      status: "complete",
      completed_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

// Most recent unfinished reading for this user, if any (for resume).
export async function getActiveReading(userId) {
  const { data, error } = await supabase
    .from("readings")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  return data?.[0] ?? null;
}

export async function abandonReading(id) {
  // Soft-drop: mark active reading complete-less so it stops resuming.
  const { error } = await supabase.from("readings").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
