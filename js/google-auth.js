(() => {
  const ACCOUNT = {
    name: "Gopinath S",
    email: "gokulvikash1234@gmail.com",
    initials: "GS",
  };

  function $(s, root = document) {
    return root.querySelector(s);
  }

  function overlay() {
    return $("#g-overlay");
  }

  function showStep(step) {
    const root = overlay();
    if (!root) return;
    root.hidden = false;
    root.dataset.step = step;
    $("#g-step-choose", root).hidden = step !== "choose";
    $("#g-step-consent", root).hidden = step !== "consent";
    document.body.style.overflow = "hidden";
  }

  function closeGoogle() {
    const root = overlay();
    if (!root) return;
    root.hidden = true;
    document.body.style.overflow = "";
  }

  function finishLogin() {
    const user = {
      name: ACCOUNT.name,
      email: ACCOUNT.email,
      password: "google-oauth",
      role: "admin",
      provider: "google",
    };

    if (window.TeamLinkAuth?.completeGoogleLogin) {
      window.TeamLinkAuth.completeGoogleLogin(user);
      return;
    }

    const key = "teamlink.session";
    localStorage.setItem(
      key,
      JSON.stringify({
        email: user.email,
        name: user.name,
        role: "admin",
        provider: "google",
        at: Date.now(),
      })
    );
    location.href = "./app.html";
  }

  function openGoogleSignIn() {
    showStep("choose");
  }

  function bind() {
    const root = overlay();
    if (!root || root.dataset.bound) return;
    root.dataset.bound = "1";

    $("#g-pick-account", root)?.addEventListener("click", () => showStep("consent"));
    $("#g-use-another", root)?.addEventListener("click", () => {
      // Keep demo simple: re-select primary sample account
      showStep("consent");
    });
    $("#g-cancel", root)?.addEventListener("click", closeGoogle);
    $("#g-continue", root)?.addEventListener("click", finishLogin);
    $("#g-switch-account", root)?.addEventListener("click", () => showStep("choose"));

    root.addEventListener("click", (e) => {
      if (e.target === root) closeGoogle();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !root.hidden) closeGoogle();
    });
  }

  window.TeamLinkGoogle = {
    open: openGoogleSignIn,
    close: closeGoogle,
    bind,
    account: ACCOUNT,
  };

  document.addEventListener("DOMContentLoaded", bind);
  if (document.readyState !== "loading") bind();
})();
