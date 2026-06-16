import { h } from "../util.js";

// Two-step email OTP: enter email → receive code → enter code.
export function AuthView(state, actions) {
  const wrap = h("div", { class: "screen screen--narrow" });

  const header = h("div", { class: "brand" },
    h("div", { class: "brand__eyebrow" }, "GiroVagabondo"),
    h("h1", { class: "brand__title" }, "Cartomante"),
    h("div", { class: "brand__sub" }, "LAY YOUR OWN CARDS"),
  );

  if (state.auth.step === "email") {
    const input = h("input", {
      type: "email",
      class: "field",
      placeholder: "you@email.com",
      autocomplete: "email",
      inputmode: "email",
      value: state.auth.email,
    });
    input.addEventListener("input", (e) => { state.auth.email = e.target.value; });

    const btn = h("button", {
      class: "btn btn--primary",
      disabled: state.auth.sending,
      onClick: () => actions.sendCode(input.value.trim()),
    }, state.auth.sending ? "Sending…" : "Send me a code");

    input.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });

    wrap.append(header,
      h("p", { class: "lede" }, "Enter your email and we'll send a one-time code. No passwords."),
      h("label", { class: "field-label" }, "Email"),
      input,
      btn,
    );
  } else {
    const input = h("input", {
      type: "text",
      class: "field",
      placeholder: "6-digit code",
      autocomplete: "one-time-code",
      inputmode: "numeric",
      value: state.auth.token,
    });
    input.addEventListener("input", (e) => { state.auth.token = e.target.value; });

    const btn = h("button", {
      class: "btn btn--primary",
      disabled: state.auth.verifying,
      onClick: () => actions.verifyCode(input.value.trim()),
    }, state.auth.verifying ? "Verifying…" : "Enter");

    input.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });

    wrap.append(header,
      h("p", { class: "lede" }, `We sent a code to ${state.auth.email}. Enter it below.`),
      h("label", { class: "field-label" }, "Code"),
      input,
      btn,
      h("button", { class: "btn btn--ghost-quiet", onClick: () => actions.backToEmail() }, "Use a different email"),
    );
  }

  return wrap;
}
