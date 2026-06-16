// callReader(messages, systemPrompt) → interpretation text.
// client → Supabase Edge Function → Anthropic → back. The Edge Function holds
// the ANTHROPIC_API_KEY; we never touch it client-side.

import { SUPABASE_URL, SUPABASE_ANON_KEY, supabase } from "../supabase.js";

export async function callReader(messages, systemPrompt) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token ?? SUPABASE_ANON_KEY;

  const res = await fetch(`${SUPABASE_URL}/functions/v1/cartomante-read`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ messages, systemPrompt }),
  });

  let payload;
  try {
    payload = await res.json();
  } catch {
    throw new Error(`Reader unreachable (HTTP ${res.status})`);
  }

  if (!res.ok || payload.error) {
    throw new Error(payload.error ?? `Reader error (HTTP ${res.status})`);
  }
  if (!payload.text) {
    throw new Error("The cards returned nothing. Try again.");
  }
  return payload.text;
}
