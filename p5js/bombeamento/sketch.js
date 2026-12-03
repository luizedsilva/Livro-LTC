// =====================================================================
// Simulador do Lema do Bombeamento para Linguagens Regulares
// Teoria de Linguagens e Compiladores
// =====================================================================

const MAX_P = 10;
const MAX_I_SLIDER = 6;

const COLORS = {
  x: { fill: "#dbeafe", stroke: "#1769aa" },
  y: { fill: "#ffedd5", stroke: "#c2410c" },
  z: { fill: "#dcfce7", stroke: "#18794e" },
};

// ---------------------------------------------------------------------
// Funções auxiliares de pertinência
// ---------------------------------------------------------------------
function count(s, c) {
  let n = 0;
  for (const ch of s) if (ch === c) n++;
  return n;
}

function runDFA(dfa, s) {
  const seq = [dfa.start];
  let q = dfa.start;
  for (const ch of s) {
    if (!dfa.alphabet.includes(ch)) return null;
    q = dfa.delta[q][ch];
    seq.push(q);
  }
  return seq;
}

function dfaMember(dfa) {
  return (s) => {
    const seq = runDFA(dfa, s);
    return seq !== null && dfa.finals.includes(seq[seq.length - 1]);
  };
}

// ---------------------------------------------------------------------
// Linguagens disponíveis
// ---------------------------------------------------------------------
const DFA_01S0 = {
  alphabet: ["0", "1"],
  states: ["q0", "q1", "q2", "q3"],
  start: "q0",
  finals: ["q2"],
  delta: {
    q0: { 0: "q1", 1: "q3" },
    q1: { 0: "q2", 1: "q1" },
    q2: { 0: "q3", 1: "q3" },
    q3: { 0: "q3", 1: "q3" },
  },
};

const DFA_PAR1 = {
  alphabet: ["0", "1"],
  states: ["q0", "q1"],
  start: "q0",
  finals: ["q0"],
  delta: {
    q0: { 0: "q0", 1: "q1" },
    q1: { 0: "q1", 1: "q0" },
  },
};

const DFA_AB = {
  alphabet: ["a", "b"],
  states: ["q0", "q1", "q2"],
  start: "q0",
  finals: ["q0"],
  delta: {
    q0: { a: "q1", b: "q2" },
    q1: { a: "q2", b: "q0" },
    q2: { a: "q2", b: "q2" },
  },
};

const DFA_END01 = {
  alphabet: ["0", "1"],
  states: ["q0", "q1", "q2"],
  start: "q0",
  finals: ["q2"],
  delta: {
    q0: { 0: "q1", 1: "q0" },
    q1: { 0: "q1", 1: "q2" },
    q2: { 0: "q1", 1: "q0" },
  },
};

const LANGUAGES = [
  {
    name: "Regular: 01*0",
    info: "Um 0, qualquer quantidade de 1s e um 0. AFD completo com 4 estados.",
    dfa: DFA_01S0,
    suggest: (p) => "0" + "1".repeat(p) + "0",
  },
  {
    name: "Regular: número par de 1s",
    info: "Cadeias sobre {0,1} com quantidade par de 1s. AFD com 2 estados.",
    dfa: DFA_PAR1,
    suggest: (p) => "1" + "0".repeat(p) + "1",
  },
  {
    name: "Regular: (ab)*",
    info: "Repetições de ab. AFD completo com 3 estados.",
    dfa: DFA_AB,
    suggest: (p) => "ab".repeat(p),
  },
  {
    name: "Regular: terminam em 01",
    info: "Cadeias sobre {0,1} que terminam em 01. AFD com 3 estados.",
    dfa: DFA_END01,
    suggest: (p) => "1".repeat(p) + "01",
  },
  {
    name: "{ 0ⁿ1ⁿ | n ≥ 0 }",
    info: "Mesma quantidade de 0s e 1s, com todos os 0s antes dos 1s.",
    member: (s) => /^0*1*$/.test(s) && count(s, "0") === count(s, "1"),
    suggest: (p) => "0".repeat(p) + "1".repeat(p),
  },
  {
    name: "{ w | w tem tantos 0s quanto 1s }",
    info: "Cadeias sobre {0,1} com igual número de 0s e 1s, em qualquer ordem. Experimente s = (01)ᵖ e compare.",
    member: (s) => /^[01]*$/.test(s) && count(s, "0") === count(s, "1"),
    suggest: (p) => "0".repeat(p) + "1".repeat(p),
  },
  {
    name: "{ ww | w ∈ {0,1}* }",
    info: "Cadeias formadas por uma palavra repetida duas vezes.",
    member: (s) => {
      if (!/^[01]*$/.test(s) || s.length % 2 !== 0) return false;
      const h = s.length / 2;
      return s.slice(0, h) === s.slice(h);
    },
    suggest: (p) => "0".repeat(p) + "1" + "0".repeat(p) + "1",
  },
  {
    name: "Palíndromos sobre {0,1}",
    info: "Cadeias iguais ao seu reverso.",
    member: (s) => /^[01]*$/.test(s) && s === [...s].reverse().join(""),
    suggest: (p) => "0".repeat(p) + "1" + "0".repeat(p),
  },
  {
    name: "{ 1^(n²) | n ≥ 0 }",
    info: "Cadeias de 1s cujo comprimento é um quadrado perfeito.",
    member: (s) => {
      if (!/^1*$/.test(s)) return false;
      const r = Math.round(Math.sqrt(s.length));
      return r * r === s.length;
    },
    suggest: (p) => "1".repeat(p * p),
  },
  {
    name: "{ 0ⁱ1ʲ | i > j }",
    info: "Mais 0s do que 1s. Aqui é preciso bombear para baixo (i = 0).",
    member: (s) => /^0*1*$/.test(s) && count(s, "0") > count(s, "1"),
    suggest: (p) => "0".repeat(p + 1) + "1".repeat(p),
  },
  {
    name: "Parênteses balanceados",
    info: "Cadeias sobre { (, ) } bem balanceadas, como em expressões aritméticas.",
    member: (s) => {
      if (!/^[()]*$/.test(s)) return false;
      let d = 0;
      for (const ch of s) {
        d += ch === "(" ? 1 : -1;
        if (d < 0) return false;
      }
      return d === 0;
    },
    suggest: (p) => "(".repeat(p) + ")".repeat(p),
  },
];

LANGUAGES.forEach((L) => {
  L.regular = !!L.dfa;
  if (L.regular) L.member = dfaMember(L.dfa);
});

// ---------------------------------------------------------------------
// Estado do simulador
// ---------------------------------------------------------------------
let lang = LANGUAGES[0];
let p = 4;
let s = "";
let wordOk = false;
let lx = 0;
let ly = 1;
let pumpI = 2;
let maxI = 4;

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------
// p5.js
// ---------------------------------------------------------------------
function setup() {
  const container = $("canvas-container");
  const canvas = createCanvas(Math.max(600, container.clientWidth), 320);
  canvas.parent("canvas-container");
  textFont("Arial");

  const sel = $("language");
  LANGUAGES.forEach((L, k) => {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = L.name;
    sel.appendChild(opt);
  });

  sel.addEventListener("change", () => {
    lang = LANGUAGES[Number(sel.value)];
    onLanguageChange();
  });
  $("pumpLength").addEventListener("change", () => {
    p = clamp(parseInt($("pumpLength").value, 10) || 1, 1, MAX_P);
    $("pumpLength").value = p;
    suggestWord();
  });
  $("maxI").addEventListener("change", () => {
    maxI = clamp(parseInt($("maxI").value, 10) || 1, 1, 8);
    $("maxI").value = maxI;
    buildTable();
  });
  $("randomP").addEventListener("click", () => {
    p = Math.floor(Math.random() * 5) + 3;
    $("pumpLength").value = p;
    suggestWord();
  });
  $("suggest").addEventListener("click", suggestWord);
  $("applyWord").addEventListener("click", applyWord);
  $("inputWord").addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyWord();
  });
  $("lenX").addEventListener("input", () => {
    lx = Number($("lenX").value);
    syncSliders();
  });
  $("lenY").addEventListener("input", () => {
    ly = Number($("lenY").value);
    syncSliders();
  });
  $("pumpI").addEventListener("input", () => {
    pumpI = Number($("pumpI").value);
    syncSliders();
  });
  $("dfaSplit").addEventListener("click", dfaSplit);
  $("advSplit").addEventListener("click", adversarySplit);

  $("pumpI").max = MAX_I_SLIDER;
  onLanguageChange();
}

function windowResized() {
  const container = $("canvas-container");
  resizeCanvas(Math.max(600, container.clientWidth), 320);
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

// ---------------------------------------------------------------------
// Interface
// ---------------------------------------------------------------------
function onLanguageChange() {
  $("languageInfo").textContent = lang.info;
  const pInput = $("pumpLength");
  if (lang.regular) {
    p = lang.dfa.states.length;
    pInput.value = p;
    pInput.disabled = true;
    $("randomP").disabled = true;
    $("dfaSplit").disabled = false;
    $("pumpInfo").textContent =
      "Linguagem regular: p é o número de estados do AFD (" + p + ").";
  } else {
    p = clamp(parseInt(pInput.value, 10) || 4, 1, MAX_P);
    pInput.disabled = false;
    $("randomP").disabled = false;
    $("dfaSplit").disabled = true;
    $("pumpInfo").textContent =
      "Supondo a linguagem regular, p é desconhecido: teste vários valores.";
  }
  suggestWord();
}

function suggestWord() {
  $("inputWord").value = lang.suggest(p);
  applyWord();
}

function applyWord() {
  s = $("inputWord").value.trim();
  const st = $("wordStatus");
  const inL = lang.member(s);
  wordOk = inL && s.length >= p;

  if (!inL) {
    st.className = "status error";
    st.textContent = `A cadeia "${s}" não pertence à linguagem. Escolha s ∈ L.`;
  } else if (s.length < p) {
    st.className = "status error";
    st.textContent = `|s| = ${s.length} < p = ${p}. O lema só vale para cadeias com |s| ≥ p.`;
  } else {
    st.className = "status accept";
    st.textContent = `s ∈ L e |s| = ${s.length} ≥ p = ${p}. Agora o adversário escolhe a decomposição s = xyz.`;
  }

  lx = 0;
  ly = 1;
  if (wordOk && lang.regular) dfaSplit();
  else syncSliders();
  buildTable();
}

function syncSliders() {
  const limit = Math.min(p, s.length);
  const lenX = $("lenX");
  const lenY = $("lenY");
  lenX.max = Math.max(0, limit - 1);
  lx = clamp(lx, 0, Math.max(0, limit - 1));
  lenX.value = lx;
  lenY.min = 1;
  lenY.max = Math.max(1, limit - lx);
  ly = clamp(ly, 1, Math.max(1, limit - lx));
  lenY.value = ly;
  lenX.disabled = lenY.disabled = !wordOk;

  $("lenXVal").textContent = lx;
  $("lenYVal").textContent = ly;
  $("pumpIVal").textContent = pumpI;

  updatePumpStatus();
  highlightRow();
}

function parts(a = lx, b = ly) {
  return { x: s.slice(0, a), y: s.slice(a, a + b), z: s.slice(a + b) };
}

function pumped(i, a = lx, b = ly) {
  const { x, y, z } = parts(a, b);
  return x + y.repeat(i) + z;
}

function show(w) {
  return w === "" ? "ε" : w;
}

function updatePumpStatus() {
  const st = $("pumpStatus");
  if (!wordOk) {
    st.className = "status";
    st.textContent = "Escolha primeiro uma cadeia válida.";
    return;
  }
  const { x, y, z } = parts();
  const w = pumped(pumpI);
  const inL = lang.member(w);
  st.className = "status " + (inL ? "accept" : "reject");
  st.innerHTML =
    `x = <span class="seg-x">${show(x)}</span>, ` +
    `y = <span class="seg-y">${show(y)}</span>, ` +
    `z = <span class="seg-z">${show(z)}</span>; ` +
    `xy<sup>${pumpI}</sup>z = ${show(w)} ` +
    (inL ? "∈ L: a cadeia bombeada continua na linguagem."
         : "∉ L: este i quebra a decomposição escolhida.");
}

// Decomposição obtida pelo caminho do AFD (casa dos pombos)
function dfaSplit() {
  if (!lang.regular || !wordOk) return;
  const seq = runDFA(lang.dfa, s);
  const seen = {};
  for (let k = 0; k <= p && k < seq.length; k++) {
    if (seen[seq[k]] !== undefined) {
      lx = seen[seq[k]];
      ly = k - lx;
      break;
    }
    seen[seq[k]] = k;
  }
  syncSliders();
}

// Primeiro i (0..maxI) tal que xy^iz ∉ L, ou -1
function breakingI(a, b) {
  for (let i = 0; i <= maxI; i++) {
    if (!lang.member(pumped(i, a, b))) return i;
  }
  return -1;
}

function allSplits() {
  const list = [];
  const limit = Math.min(p, s.length);
  for (let a = 0; a < limit; a++) {
    for (let b = 1; a + b <= limit; b++) {
      list.push({ a, b, k: breakingI(a, b) });
    }
  }
  return list;
}

// O adversário escolhe a decomposição mais difícil de quebrar
function adversarySplit() {
  if (!wordOk) return;
  const list = allSplits();
  const resist = list.filter((d) => d.k === -1);
  let pick;
  if (resist.length > 0) {
    pick = resist[Math.floor(Math.random() * resist.length)];
  } else {
    const worst = Math.max(...list.map((d) => d.k));
    const cands = list.filter((d) => d.k === worst);
    pick = cands[Math.floor(Math.random() * cands.length)];
  }
  lx = pick.a;
  ly = pick.b;
  syncSliders();
}

function buildTable() {
  const table = $("splitTable");
  const concl = $("conclusion");
  if (!wordOk) {
    table.innerHTML = "";
    concl.className = "status";
    concl.textContent = "Escolha uma cadeia válida para analisar as decomposições.";
    return;
  }

  const list = allSplits();
  let html = "<thead><tr><th>x</th><th>y</th><th>z</th>";
  for (let i = 0; i <= maxI; i++) html += `<th>i=${i}</th>`;
  html += "<th>Resultado</th></tr></thead><tbody>";

  list.forEach((d) => {
    const { x, y, z } = parts(d.a, d.b);
    html += `<tr data-a="${d.a}" data-b="${d.b}">`;
    html += `<td class="seg-x">${show(x)}</td><td class="seg-y">${show(y)}</td><td class="seg-z">${show(z)}</td>`;
    for (let i = 0; i <= maxI; i++) {
      const inL = lang.member(pumped(i, d.a, d.b));
      html += `<td class="${inL ? "in" : "out"}">${inL ? "∈" : "∉"}</td>`;
    }
    html += d.k >= 0
      ? `<td class="ok">quebra com i=${d.k}</td>`
      : `<td class="resist">resiste</td>`;
    html += "</tr>";
  });
  html += "</tbody>";
  table.innerHTML = html;

  table.querySelectorAll("tbody tr").forEach((tr) => {
    tr.addEventListener("click", () => {
      lx = Number(tr.dataset.a);
      ly = Number(tr.dataset.b);
      syncSliders();
      $("canvas-container").scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  const nRes = list.filter((d) => d.k === -1).length;
  if (nRes === 0) {
    concl.className = "status reject";
    concl.textContent =
      `Todas as ${list.length} decomposições foram quebradas. Para p = ${p}, ` +
      `a cadeia s contradiz o lema. Uma prova precisa repetir esse argumento para ` +
      `qualquer p: experimente outros valores.`;
  } else if (lang.regular) {
    concl.className = "status accept";
    concl.textContent =
      `${nRes} de ${list.length} decomposições resistem ao bombeamento ` +
      `(i = 0..${maxI}). Como esperado: a linguagem é regular e o lema garante ` +
      `que pelo menos uma decomposição funciona para todo i.`;
  } else {
    concl.className = "status";
    concl.textContent =
      `${nRes} de ${list.length} decomposições resistem ao bombeamento ` +
      `(i = 0..${maxI}). Esta cadeia não leva à contradição: escolha outra s.`;
  }
  highlightRow();
}

function highlightRow() {
  document.querySelectorAll("#splitTable tbody tr").forEach((tr) => {
    const sel = Number(tr.dataset.a) === lx && Number(tr.dataset.b) === ly;
    tr.classList.toggle("selected", sel);
  });
}

// ---------------------------------------------------------------------
// Desenho
// ---------------------------------------------------------------------
function segmentOf(k, a, b) {
  if (k < a) return "x";
  if (k < a + b) return "y";
  return "z";
}

function draw() {
  background(255);
  if (!wordOk || s.length === 0) {
    fill("#68707b");
    noStroke();
    textSize(16);
    textAlign(CENTER, CENTER);
    text("Escolha uma cadeia s ∈ L com |s| ≥ p.", width / 2, height / 2);
    return;
  }

  const left = 110;
  const avail = width - left - 30;
  const n = s.length;
  const bw = Math.min(34, avail / n);

  // ---- Estados do AFD (apenas linguagens regulares) ----
  const rowStates = 55;
  if (lang.regular) {
    const seq = runDFA(lang.dfa, s);
    fill("#20242a");
    noStroke();
    textSize(13);
    textAlign(LEFT, CENTER);
    text("estados", 14, rowStates);
    const loop = seq[lx] === seq[lx + ly];
    const r = Math.max(3, Math.min(13, bw / 2 - 2));
    for (let k = 0; k <= n; k++) {
      const cx = left + k * bw;
      const hl = loop && (k === lx || k === lx + ly);
      stroke(hl ? COLORS.y.stroke : "#8a929c");
      strokeWeight(hl ? 2.5 : 1);
      fill(hl ? COLORS.y.fill : "#ffffff");
      circle(cx, rowStates, 2 * r);
      if (lang.dfa.finals.includes(seq[k]) && r >= 8) {
        noFill();
        circle(cx, rowStates, 2 * r - 5);
      }
      if (r >= 10) {
        noStroke();
        fill("#20242a");
        textAlign(CENTER, CENTER);
        textSize(10);
        text(seq[k], cx, rowStates);
      }
    }
    if (loop) {
      // arco indicando o laço lido por y
      const x1 = left + lx * bw;
      const x2 = left + (lx + ly) * bw;
      noFill();
      stroke(COLORS.y.stroke);
      strokeWeight(2);
      const mid = (x1 + x2) / 2;
      const hgt = 22;
      bezier(x1, rowStates - r, x1, rowStates - r - hgt, x2, rowStates - r - hgt, x2, rowStates - r);
      noStroke();
      fill(COLORS.y.stroke);
      textSize(11);
      textAlign(CENTER, BOTTOM);
      text("laço: rⱼ = rₗ", mid, rowStates - r - hgt + 2);
    }
  }

  // ---- Cadeia s dividida em x, y, z ----
  const rowS = 115;
  drawLabels(rowS - 14, left, bw, lx, ly, n);
  drawWord(s, rowS, left, bw, (k) => segmentOf(k, lx, ly), "s");

  // ---- Marca do comprimento p ----
  const pEnd = Math.min(p, n);
  const yb = rowS + bw + 12;
  stroke("#20242a");
  strokeWeight(1.2);
  line(left, yb, left + pEnd * bw, yb);
  line(left, yb - 4, left, yb + 4);
  line(left + pEnd * bw, yb - 4, left + pEnd * bw, yb + 4);
  noStroke();
  fill("#20242a");
  textSize(12);
  textAlign(CENTER, TOP);
  text(`primeiros p = ${p} símbolos  (|xy| = ${lx + ly} ≤ p)`, left + (pEnd * bw) / 2, yb + 5);

  // ---- Cadeia bombeada ----
  const { x, y, z } = parts();
  const w = pumped(pumpI);
  const m = w.length;
  const rowP = rowS + bw + 85;
  const bw2 = m > 0 ? Math.min(bw, avail / m) : bw;
  const segP = (k) => {
    if (k < x.length) return "x";
    if (k < x.length + y.length * pumpI) return "y";
    return "z";
  };
  if (m > 0) {
    drawWord(w, rowP, left, bw2, segP, "");
    // separadores entre as cópias de y
    stroke(COLORS.y.stroke);
    strokeWeight(2.5);
    for (let c = 1; c < pumpI; c++) {
      const xs = left + (x.length + c * y.length) * bw2;
      line(xs, rowP - 3, xs, rowP + bw2 + 3);
    }
  } else {
    noStroke();
    fill("#68707b");
    textSize(14);
    textAlign(LEFT, CENTER);
    text("ε (cadeia vazia)", left, rowP + 12);
  }
  noStroke();
  fill("#20242a");
  textSize(14);
  textAlign(LEFT, CENTER);
  text(`xy${superscript(pumpI)}z`, 14, rowP + Math.max(bw2, 24) / 2);

  const inL = lang.member(w);
  textSize(15);
  textAlign(LEFT, TOP);
  fill(inL ? "#18794e" : "#b42318");
  const yv = rowP + Math.max(bw2, 24) + 14;
  text(
    (inL ? "✓  xy" + superscript(pumpI) + "z ∈ L" : "✗  xy" + superscript(pumpI) + "z ∉ L") +
      `   (|xy${superscript(pumpI)}z| = ${m})`,
    left,
    yv
  );
}

function drawLabels(yy, left, bw, a, b, n) {
  const segs = [
    { name: "x", from: 0, to: a },
    { name: "y", from: a, to: a + b },
    { name: "z", from: a + b, to: n },
  ];
  textSize(14);
  textAlign(CENTER, BOTTOM);
  segs.forEach((sg) => {
    if (sg.to <= sg.from) return;
    const x1 = left + sg.from * bw + 2;
    const x2 = left + sg.to * bw - 2;
    stroke(COLORS[sg.name].stroke);
    strokeWeight(2);
    line(x1, yy, x2, yy);
    noStroke();
    fill(COLORS[sg.name].stroke);
    text(sg.name, (x1 + x2) / 2, yy - 2);
  });
}

function drawWord(w, yy, left, bw, segFn, label) {
  if (label) {
    noStroke();
    fill("#20242a");
    textSize(14);
    textAlign(LEFT, CENTER);
    text(label, 14, yy + bw / 2);
  }
  for (let k = 0; k < w.length; k++) {
    const c = COLORS[segFn(k)];
    stroke(c.stroke);
    strokeWeight(1);
    fill(c.fill);
    rect(left + k * bw, yy, bw, bw);
    if (bw >= 12) {
      noStroke();
      fill("#20242a");
      textAlign(CENTER, CENTER);
      textSize(Math.min(18, bw * 0.6));
      text(w[k], left + k * bw + bw / 2, yy + bw / 2 + 1);
    }
  }
}

function superscript(n) {
  const sup = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  return String(n)
    .split("")
    .map((d) => sup[Number(d)])
    .join("");
}
