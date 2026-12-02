(() => {
const $ = (s) => document.querySelector(s);

const R = new THREE.WebGLRenderer({
  canvas: $("#c"),
  antialias: true,
  alpha: true,
});
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.15;

const S = new THREE.Scene();
const C = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
C.position.set(0, 1.2, 16);
S.add(new THREE.HemisphereLight(0xffffff, 0x3a3a80, 0.8));

const key = new THREE.DirectionalLight(0xffffff, 1.4);
key.position.set(5, 9, 7);
S.add(key);

const p1 = new THREE.PointLight(0x4a8bff, 3, 40);
const p2 = new THREE.PointLight(0xb06bff, 2.5, 40);
p1.position.set(-7, 2, 5);
p2.position.set(7, -3, 4);
S.add(p1, p2);

const G = new THREE.Group();
S.add(G);
let fl = [];
let rg = [];

const mat = (c, o) =>
  new THREE.MeshPhysicalMaterial(
    Object.assign(
      {
        color: c,
        roughness: 0.2,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      },
      o || {}
    )
  );

const M = (geo, m, x, y, z) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x || 0, y || 0, z || 0);
  return o;
};

function person(c, k) {
  const g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(0.46, 48, 32), mat(c), 0, 1.05, 0));
  const b = M(
    new THREE.SphereGeometry(0.85, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(c)
  );
  b.scale.set(1, 0.95, 0.75);
  g.add(b);
  g.scale.setScalar(k);
  return g;
}

function team(c1, c2, k) {
  const g = new THREE.Group();
  g.add(person(c1, k));
  const a = person(c2, k * 0.82);
  const b = person(c2, k * 0.82);
  a.position.set(-1.25 * k, 0, -0.35);
  b.position.set(1.25 * k, 0, -0.35);
  g.add(a, b);
  return g;
}

const ring = (r, c, t) =>
  M(
    new THREE.TorusGeometry(r, t || 0.035, 16, 160),
    new THREE.MeshBasicMaterial({ color: c })
  );

function rrect(w, h, r, d, c) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 6,
    curveSegments: 12,
  });
  geo.center();
  return M(geo, mat(c));
}

function iconTex(t) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  x.strokeStyle = "#fff";
  x.fillStyle = "rgba(255,255,255,.3)";
  x.lineWidth = 8;
  x.lineJoin = x.lineCap = "round";
  if (t == "chat") {
    x.beginPath();
    x.rect(20, 26, 88, 60);
    x.moveTo(40, 86);
    x.lineTo(40, 106);
    x.lineTo(62, 86);
    x.fill();
    x.stroke();
  } else if (t == "cal") {
    x.beginPath();
    x.rect(20, 28, 88, 78);
    x.moveTo(20, 54);
    x.lineTo(108, 54);
    x.moveTo(44, 16);
    x.lineTo(44, 38);
    x.moveTo(84, 16);
    x.lineTo(84, 38);
    x.fill();
    x.stroke();
  } else if (t == "folder") {
    x.beginPath();
    x.moveTo(16, 36);
    x.lineTo(52, 36);
    x.lineTo(62, 48);
    x.lineTo(112, 48);
    x.lineTo(112, 98);
    x.lineTo(16, 98);
    x.closePath();
    x.fill();
    x.stroke();
  } else if (t == "plane") {
    x.beginPath();
    x.moveTo(16, 60);
    x.lineTo(112, 18);
    x.lineTo(72, 112);
    x.lineTo(58, 70);
    x.closePath();
    x.fill();
    x.stroke();
  } else if (t == "check") {
    x.beginPath();
    x.rect(22, 22, 84, 84);
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(42, 64);
    x.lineTo(58, 80);
    x.lineTo(88, 46);
    x.stroke();
  } else {
    x.lineWidth = 14;
    x.beginPath();
    x.moveTo(36, 100);
    x.lineTo(36, 64);
    x.moveTo(64, 100);
    x.lineTo(64, 28);
    x.moveTo(92, 100);
    x.lineTo(92, 48);
    x.stroke();
  }
  return new THREE.CanvasTexture(c);
}

function tile(g, t, c, s, x, y, z) {
  const o = rrect(s, s, s * 0.28, s * 0.25, c);
  const p = M(
    new THREE.PlaneGeometry(s * 0.62, s * 0.62),
    new THREE.MeshBasicMaterial({ map: iconTex(t), transparent: true }),
    0,
    0,
    s * 0.125 + 0.09
  );
  o.add(p);
  o.position.set(x, y, z);
  o.userData = { y0: y, f: Math.random() * 6, a: 0.16 };
  g.add(o);
  fl.push(o);
}

function winTex() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#000";
  x.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 16; j++) {
      if (Math.random() < 0.45) {
        x.fillStyle = ["#ffcf70", "#7fb0ff", "#ffe7a8"][(Math.random() * 3) | 0];
        x.fillRect(i * 8 + 1, j * 8 + 1, 5, 5);
      }
    }
  }
  return new THREE.CanvasTexture(c);
}

function glass(g, s, x, y, z, col) {
  const b = M(
    new THREE.BoxGeometry(s, s, s),
    mat(col, { transparent: true, opacity: 0.35, roughness: 0.05 }),
    x,
    y,
    z
  );
  b.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(b.geometry),
      new THREE.LineBasicMaterial({ color: 0xcfe6ff })
    )
  );
  b.userData = { y0: y, f: Math.random() * 6, a: 0.25, r: 1 };
  g.add(b);
  fl.push(b);
}

const B = [
  (g) => {
    [
      [3.4, "#1b2a8a", -1.5],
      [2.7, "#2a43c8", -1.15],
      [2, "#4a7bff", -0.8],
    ].forEach((a) =>
      g.add(
        M(new THREE.CylinderGeometry(a[0], a[0], 0.34, 72), mat(a[1]), 0, a[2], 0)
      )
    );
    const r = ring(2.02, 0x37e6ff, 0.05);
    r.rotation.x = Math.PI / 2;
    r.position.y = -0.62;
    g.add(r);
    const t = team("#4a95ff", "#9a6cff", 1.1);
    t.position.y = -0.62;
    g.add(t);
    const o = ring(3.1, 0x37e6ff);
    o.rotation.x = 1.25;
    o.position.y = 0.6;
    g.add(o);
    rg.push(o);
    tile(g, "cal", "#6f6bff", 1.2, -3.3, 2.6, 0.5);
    tile(g, "folder", "#ff9a2a", 1.2, 3.2, 1.8, 0);
    tile(g, "chat", "#3d8bff", 1.3, -3.6, -0.4, 1);
    tile(g, "plane", "#2ac8ff", 1.1, 3.3, -0.6, 1.2);
  },
  (g) => {
    g.add(
      M(new THREE.SphereGeometry(1.9, 48, 32), mat("#3d6bff"), -3.4, -2.4, -1.5)
    );
    g.add(M(new THREE.BoxGeometry(4.6, 0.3, 3), mat("#eaf0ff"), 0, -1.7, 0));
    g.add(M(new THREE.BoxGeometry(3.4, 0.05, 1.2), mat("#9aaaf0"), 0, -1.52, 0.5));
    const p = M(
      new THREE.BoxGeometry(2.2, 1.7, 0.12),
      mat("#ffffff", { transparent: true, opacity: 0.45 }),
      3.1,
      1.4,
      -0.6
    );
    p.rotation.y = -0.4;
    [0.5, 0.9, 1.3].forEach((h, i) =>
      p.add(
        M(
          new THREE.BoxGeometry(0.28, h, 0.2),
          mat(["#3d7bff", "#4a5cff", "#7a3cff"][i]),
          -0.6 + i * 0.6,
          -0.7 + h / 2,
          0.1
        )
      )
    );
    g.add(p);
    const t = team("#4a95ff", "#9a6cff", 1.15);
    t.position.y = -1.55;
    g.add(t);
    const o = ring(3.7, 0xa45cff, 0.09);
    o.rotation.x = 1.35;
    o.position.y = -1;
    g.add(o);
    rg.push(o);
    tile(g, "chat", "#3d8bff", 1.2, -3, 1, 0.8);
    tile(g, "folder", "#ffb02a", 1, 3.8, -0.4, 1);
  },
  (g) => {
    const w = winTex();
    for (let i = 0; i < 14; i++) {
      const h = 3 + Math.random() * 6;
      const b = M(
        new THREE.BoxGeometry(1.1, h, 1.1),
        new THREE.MeshStandardMaterial({
          color: "#10186a",
          emissive: 0xffffff,
          emissiveMap: w,
          emissiveIntensity: 0.9,
        }),
        -9 + i * 1.4,
        h / 2 - 3.2,
        -5 - Math.random() * 3
      );
      g.add(b);
    }
    g.add(
      M(new THREE.CylinderGeometry(3.8, 3.8, 0.22, 64), mat("#1a2480"), 0, -1.9, 0)
    );
    [-3, -1.5, 0, 1.5, 3].forEach((x, i) => {
      const p = person("#0c1244", 0.8);
      p.position.set(x, -1.8, i % 2 ? -1 : -0.2);
      g.add(p);
    });
    ["chat", "check", "cal", "bars"].forEach((t, i) =>
      tile(g, t, "#2a3cc0", 1, -3.4 + i * 2.3, 2.2, 0.5)
    );
  },
  (g) => {
    const o = rrect(4.2, 4.2, 1.1, 0.9, "#5a6bff");
    o.rotation.set(0.1, -0.35, 0);
    o.position.y = 0.3;
    const t = team("#ffffff", "#dcd4ff", 0.9);
    t.position.set(0, -1.35, 0.7);
    o.add(t);
    g.add(o);
    const r1 = ring(3.8, 0x3d8bff, 0.07);
    r1.rotation.x = 1.3;
    r1.position.y = -1;
    g.add(r1);
    const r2 = ring(3.3, 0xb07bff, 0.05);
    r2.rotation.set(1.2, 0, 0.4);
    r2.position.y = -1;
    g.add(r2);
    rg.push(r1, r2);
    [
      [-4, 2.5, 0.5, 0.4, "#a97dff"],
      [4, 2.1, -1, 0.28, "#6fb0ff"],
      [3.6, -2, 1, 0.3, "#c8a8ff"],
    ].forEach((a) => {
      const s = M(
        new THREE.SphereGeometry(a[3], 32, 24),
        mat(a[4]),
        a[0],
        a[1],
        a[2]
      );
      s.userData = { y0: a[1], f: Math.random() * 6, a: 0.2 };
      g.add(s);
      fl.push(s);
    });
  },
  (g) => {
    const t = team("#4a95ff", "#9a6cff", 1.6);
    t.position.y = -1.9;
    g.add(t);
    const a = ring(3.9, 0xb07bff, 0.05);
    a.rotation.x = 1.3;
    a.position.y = -0.7;
    g.add(a);
    const b = ring(3.2, 0x37e6ff, 0.04);
    b.rotation.set(1.1, 0, 0.5);
    b.position.y = -0.7;
    g.add(b);
    rg.push(a, b);
    glass(g, 1.5, -3.6, 2.3, 0.5, "#6f9bff");
    glass(g, 1.8, 3.7, 2.1, 0, "#8f7bff");
    glass(g, 1.6, 3.5, -2.1, 1, "#4ac8ff");
    glass(g, 1.4, -3.6, -2.3, 1, "#7f6bff");
  },
];

const T = [
  {
    n: "Neon Platform",
    d: 1,
    bg: "linear-gradient(135deg,#050a35,#0b1a7a 60%,#2a10a0)",
    c: ["#4a8bff", "#b06bff"],
    h: "Better things happen <em>together.</em>",
    p: "Connect. Collaborate. Grow.",
    t: "Welcome back.",
    s: "Your workspace, your way.",
  },
  {
    n: "Light Workspace",
    d: 0,
    bg: "linear-gradient(135deg,#e4eaff,#c9c0ff 60%,#b0a2ff)",
    c: ["#6a8bff", "#c07bff"],
    h: "Unite.<br>Collaborate.<br><em>Achieve.</em>",
    p: "Work together seamlessly with TeamLink.",
    t: "Welcome to TeamLink",
    s: "Sign in to continue",
  },
  {
    n: "Night City",
    d: 1,
    bg: "linear-gradient(160deg,#060a2e,#131a66 70%,#2a1a8a)",
    c: ["#5a7bff", "#ff9a5c"],
    h: "Drive Productivity <em>Together</em>",
    p: "Communicate. Plan. Achieve.",
    t: "Welcome back!",
    s: "Sign in to your TeamLink account",
  },
  {
    n: "App Icon",
    d: 0,
    bg: "linear-gradient(135deg,#e6e9ff,#b9b2ff 60%,#9c92ff)",
    c: ["#6a8bff", "#b07bff"],
    h: "Together <em>Stronger</em>",
    p: "One workspace for every team.",
    t: "Welcome to TeamLink",
    s: "Let’s get you started",
  },
  {
    n: "Glass Cubes",
    d: 1,
    bg: "linear-gradient(160deg,#08062e,#1c0f78 60%,#3a14a8)",
    c: ["#7a5bff", "#37e6ff"],
    h: "Collaborate <em>Without Limits</em>",
    p: "",
    t: "Welcome back.",
    s: "Sign in to your TeamLink",
  },
];

let cur = -1;
let mx = 0;
let my = 0;
let tx = 0;
let ty = 0;

function set(i) {
  if (i === cur) return;
  cur = i;
  const t = T[i];
  while (G.children.length) G.remove(G.children[0]);
  fl = [];
  rg = [];
  B[i](G);
  document.body.style.background = t.bg;
  document.body.classList.toggle("light", !t.d);
  p1.color.set(t.c[0]);
  p2.color.set(t.c[1]);
  $("#h").innerHTML = t.h;
  $("#hp").textContent = t.p;
  if (!document.querySelector(".tabs .on:nth-child(2)")) {
    $("#ct").textContent = t.t;
    $("#cs").textContent = t.s;
  }
  document
    .querySelectorAll("#nav button")
    .forEach((b, k) => b.classList.toggle("on", k === i));
}

T.forEach((t, i) => {
  const b = document.createElement("button");
  b.textContent = i + 1 + " · " + t.n;
  b.onclick = () => set(i);
  $("#nav").appendChild(b);
});

function size() {
  const w = innerWidth;
  const h = innerHeight;
  R.setSize(w, h);
  C.aspect = w / h;
  C.updateProjectionMatrix();
  const a = w / h;
  if (a > 1.05) {
    const hw = Math.tan((C.fov * Math.PI) / 360) * 16 * a;
    G.position.set(-hw * 0.36, -0.2, 0);
    G.scale.setScalar(Math.min(1, a / 1.5));
  } else {
    G.position.set(0, 2.6, 0);
    G.scale.setScalar(0.55);
  }
}

addEventListener("resize", size);
addEventListener("pointermove", (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});

set(2);
size();
const clk = new THREE.Clock();

(function loop() {
  const t = clk.getElapsedTime();
  tx += (mx - tx) * 0.05;
  ty += (my - ty) * 0.05;
  G.rotation.y = tx * 0.7 + Math.sin(t * 0.3) * 0.08;
  G.rotation.x = ty * 0.3;
  fl.forEach((o) => {
    o.position.y = o.userData.y0 + Math.sin(t * 1.2 + o.userData.f) * o.userData.a;
    o.rotation.y = Math.sin(t * 0.8 + o.userData.f) * 0.3;
    if (o.userData.r) o.rotation.x = t * 0.4;
  });
  rg.forEach((r, i) => (r.rotation.z = t * (0.25 + i * 0.12)));
  R.render(S, C);
  requestAnimationFrame(loop);
})();
})();
