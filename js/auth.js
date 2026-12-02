const USERS_KEY = "teamlink.users";
const SESSION_KEY = "teamlink.session";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  try {
    return (
      JSON.parse(localStorage.getItem(SESSION_KEY) || "null") ||
      JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null")
    );
  } catch {
    return null;
  }
}

function setSession(user, remember = true) {
  const payload = {
    email: user.email,
    name: user.name || String(user.email || "User").split("@")[0],
    role: "admin",
    at: Date.now(),
  };
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  (remember ? localStorage : sessionStorage).setItem(
    SESSION_KEY,
    JSON.stringify(payload)
  );
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

function showMsg(text, ok = false) {
  const el = $("#msg");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("ok", Boolean(ok && text));
}

function goToWork(user, remember = true) {
  setSession(user, remember);
  showMsg("Account ready. Opening workspace…", true);
  setTimeout(() => {
    location.href = "./app.html";
  }, 250);
}

let isRegister = false;

function mode(reg) {
  isRegister = Boolean(reg);
  $$(".tabs button").forEach((b, i) =>
    b.classList.toggle("on", isRegister ? i === 1 : i === 0)
  );
  $("#ct").textContent = isRegister ? "Create account" : "Welcome back!";
  $("#cs").textContent = isRegister
    ? "Join your team on TeamLink"
    : "Sign in to your TeamLink account";
  $(".go").textContent = isRegister ? "Create account →" : "Sign in →";
  $("#name-field")?.classList.toggle("hidden", !isRegister);
  $("#keep-row")?.classList.toggle("hidden", isRegister);
  $("#ft").innerHTML = isRegister
    ? 'Already have an account? <a href="#" id="ft-link">Sign in</a>'
    : 'New to TeamLink? <a href="#" id="ft-link">Create an account</a>';
  $("#ft-link").onclick = (e) => {
    e.preventDefault();
    mode(!isRegister);
    showMsg("");
  };
  showMsg("");
}

function handleSubmit(e) {
  e.preventDefault();
  const name = ($("#name")?.value || "").trim();
  const email = ($("#email")?.value || "").trim().toLowerCase();
  const password = $("#pw")?.value || "";
  const remember = $("#keep")?.checked ?? true;
  const users = readUsers();

  if (!email) {
    showMsg("Enter your email address.");
    return;
  }
  if (!password) {
    showMsg("Enter your password.");
    return;
  }
  if (isRegister && !name) {
    showMsg("Enter your name.");
    return;
  }

  let user = users.find((u) => u.email === email);
  if (!user) {
    user = {
      name: name || email.split("@")[0] || "User",
      email,
      password,
      role: "admin",
    };
    users.push(user);
    writeUsers(users);
  } else {
    if (isRegister && name) user.name = name;
    user.password = password;
    user.role = "admin";
    writeUsers(users.map((u) => (u.email === email ? user : u)));
  }

  goToWork(user, isRegister ? true : remember);
}

function socialLogin(provider) {
  const slug = provider.toLowerCase().replace(/\s+/g, "");
  const user = {
    name: provider + " User",
    email: slug + "@teamlink.local",
    password: "social",
    role: "admin",
  };
  const users = readUsers();
  if (!users.some((u) => u.email === user.email)) {
    users.push(user);
    writeUsers(users);
  }
  goToWork(user, true);
}

function completeGoogleLogin(user) {
  const users = readUsers();
  const existing = users.find((u) => u.email === user.email);
  if (!existing) {
    users.push(user);
    writeUsers(users);
  }
  goToWork(user, true);
}

function initAuth() {
  $("#sp")?.addEventListener("click", () => {
    const p = $("#pw");
    const show = p.type === "password";
    p.type = show ? "text" : "password";
    $("#sp").textContent = show ? "Hide" : "Show";
  });

  $$(".tabs button").forEach((b, i) => {
    b.onclick = () => mode(i === 1);
  });

  $("#ft-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    mode(!isRegister);
  });

  $("#auth-form")?.addEventListener("submit", handleSubmit);

  $("#btn-google")?.addEventListener("click", () => {
    if (window.TeamLinkGoogle?.open) {
      window.TeamLinkGoogle.open();
      return;
    }
    socialLogin("Google");
  });

  $("#btn-microsoft")?.addEventListener("click", () => {
    socialLogin("Microsoft");
  });

  $("#forgot")?.addEventListener("click", (e) => {
    e.preventDefault();
    goToWork(
      { name: "Guest", email: "guest@teamlink.local", role: "admin" },
      true
    );
  });

  // Open on Login to match the card mock
  mode(false);
}

window.TeamLinkAuth = {
  getSession,
  clearSession,
  initAuth,
  mode,
  completeGoogleLogin,
};
