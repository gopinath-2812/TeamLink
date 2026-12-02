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

function setSession(user, remember) {
  const payload = { email: user.email, name: user.name, at: Date.now() };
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

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function showMsg(text, ok = false) {
  const el = $("#msg");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("ok", Boolean(ok && text));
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
  $("#name-field").classList.toggle("hidden", !isRegister);
  $("#keep-row").classList.toggle("hidden", isRegister);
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

  if (!validEmail(email)) {
    showMsg("Enter a valid email address.");
    return;
  }
  if (password.length < 6) {
    showMsg("Password must be at least 6 characters.");
    return;
  }

  if (isRegister) {
    if (!name) {
      showMsg("Enter your name.");
      return;
    }
    if (users.some((u) => u.email === email)) {
      showMsg("An account with this email already exists.");
      return;
    }
    const user = { name, email, password };
    users.push(user);
    writeUsers(users);
    setSession(user, true);
    showMsg("Account created. Opening workspace…", true);
    setTimeout(() => {
      location.href = "./app.html";
    }, 450);
    return;
  }

  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    showMsg("Incorrect email or password.");
    return;
  }
  setSession(user, remember);
  location.href = "./app.html";
}

function initAuth() {
  $("#sp").onclick = () => {
    const p = $("#pw");
    const show = p.type === "password";
    p.type = show ? "text" : "password";
    $("#sp").textContent = show ? "Hide" : "Show";
  };

  $$(".tabs button").forEach((b, i) => {
    b.onclick = () => mode(i === 1);
  });

  $("#ft-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    mode(true);
  });

  $("#auth-form")?.addEventListener("submit", handleSubmit);

  $$(".soc button").forEach((btn) => {
    btn.onclick = () =>
      showMsg(`${btn.textContent} sign-in is coming soon.`);
  });

  $("#forgot")?.addEventListener("click", (e) => {
    e.preventDefault();
    showMsg("Password reset will be available soon.");
  });
}

window.TeamLinkAuth = {
  getSession,
  clearSession,
  initAuth,
  mode,
};
