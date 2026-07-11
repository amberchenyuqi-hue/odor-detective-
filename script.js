const svg = document.querySelector("#animation");
const tabs = [...document.querySelectorAll(".scene-tab")];
const revealBtn = document.querySelector("#reveal-btn");
const backBtn = document.querySelector("#back-btn");
const speedRange = document.querySelector("#speed-range");
const statusText = document.querySelector("#status-text");
const statusDot = document.querySelector(".status-dot");
const lessonKicker = document.querySelector("#lesson-kicker");
const lessonHeading = document.querySelector("#lesson-heading");
const lessonBody = document.querySelector("#lesson-body");
const factText = document.querySelector("#fact-text");
const talkingPoints = document.querySelector("#talking-points");

const NS = "http://www.w3.org/2000/svg";

const scents = [
  {
    id: "香味1",
    name: "花露水",
    color: "#19a7ce",
    accent: "#8de3ff",
    shape: "triangle",
    hint: "一个高高的山峰后面跟着小波浪",
    science: "花露水分子用清凉蓝表示，波形表示传感器很快有了强反应，然后慢慢恢复。",
    wave: (x) => Math.sin(x * 1.15) * 11 + Math.exp(-Math.pow(x - 2.2, 2) * 0.8) * -62,
  },
  {
    id: "香味2",
    name: "茉莉花",
    color: "#76c893",
    accent: "#fff1a8",
    shape: "circle",
    hint: "像平稳的海浪，一上一下很整齐",
    science: "茉莉花分子用茉莉绿表示，波形表示气味让传感器产生比较有节奏的变化。",
    wave: (x) => Math.sin(x * 2.1) * 31 + Math.sin(x * 0.7) * 9,
  },
  {
    id: "香味3",
    name: "桂花香",
    color: "#f7b733",
    accent: "#fff1a8",
    shape: "diamond",
    hint: "先低下去，再突然冒出一个尖尖",
    science: "桂花香分子用桂花金黄表示，波形表示传感器先被轻轻影响，随后出现明显信号。",
    wave: (x) => Math.sin(x * 1.4) * 12 + Math.exp(-Math.pow(x - 4.6, 2) * 1.2) * -70 + Math.exp(-Math.pow(x - 1.5, 2) * 1.6) * 28,
  },
  {
    id: "香味4",
    name: "薰衣草",
    color: "#8e5fd4",
    accent: "#d9b8ff",
    shape: "hexagon",
    hint: "有好几个小尖峰，像连续发来的暗号",
    science: "薰衣草分子用薰衣草紫表示，波形表示传感器收到了几次连续变化，芯片会把它们一起分析。",
    wave: (x) => Math.sin(x * 3.7) * 16 + Math.sin(x * 1.1) * 12 + (Math.sin(x * 8) > 0.82 ? -30 : 0),
  },
];

const lessons = {
  study: {
    number: "第 1 步",
    heading: "先记住 4 种香味的波形",
    body: "每一种香味都会让生物传感器产生一种不一样的电信号波形。先观察形状，再开始侦探挑战。",
    fact: "同一种香味通常会留下相似的“电信号指纹”。",
    points: [
      "先观察 4 条波形：高峰、低谷、尖峰和节奏。",
      "不同颜色代表不同气味分子：花露水蓝、茉莉绿、桂花黄、薰衣草紫。",
      "可以让孩子闭眼回忆：花露水、茉莉花、桂花、薰衣草各自是哪条波形。",
    ],
  },
  quiz: {
    number: "第 2 步",
    heading: "气味大侦探：先选未知卡片",
    body: "进入气味大侦探后会出现 4 张未知香味卡。未知香味1是薰衣草波形，未知香味2是花露水波形，未知香味3是桂花香波形，未知香味4是茉莉花波形。小朋友先选一张，再观察波形并口头猜答案。",
    fact: "侦探不是先知道答案，而是先拿到线索，再用记忆和比较来破案。",
    points: [
      "第一步先选未知香味1、2、3、4中的一张，不立刻显示真实名称。",
      "第二步出现波形后，再让孩子猜花露水、茉莉花、桂花或薰衣草。",
      "答错也没关系，科学家也是反复比较信号来找答案。",
    ],
  },
  answer: {
    number: "第 3 步",
    heading: "揭晓答案，核对线索",
    body: "答案出现后，把神秘波形和香味档案放在一起比较。相似的波形，就是传感器找到的气味线索。",
    fact: "生物传感器 = 生物识别层 + 电信号读取 + 数据判断。",
    points: [
      "气味分子先碰到识别层，像钥匙碰到合适的锁。",
      "识别后会改变一点点电流或电压。",
      "电脑把这些变化画成波形，再和已知香味进行比较。",
    ],
  },
  science: {
    number: "知识小站",
    heading: "只有形状匹配，膜蛋白才会打开",
    body: "香味分子有自己的形状，膜蛋白也有对应的凹槽。形状合适时才能结合，膜蛋白打开；不匹配的分子会被挡在外面。",
    fact: "锁匙效应说明：钥匙形状要和锁孔凹槽匹配，才可能打开这把锁。",
    points: [
      "同形状的香味分子和凹槽可以结合。",
      "不匹配的分子无法结合，所以膜蛋白不会打开。",
      "结合成功后产生电变化，芯片把它画成波形。",
    ],
  },
};

let mode = "study";
let challengeIndex = 0;
const caseOrder = [3, 0, 2, 1];
let selectedCase = null;
let answerShown = false;
let speed = Number(speedRange.value);
let time = 0;
let previousTime = performance.now();

function el(name, attrs = {}, children = []) {
  const node = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  children.forEach((child) => node.appendChild(child));
  return node;
}

function text(content, x, y, className = "label", attrs = {}) {
  const node = el("text", { x, y, class: className, ...attrs });
  node.textContent = content;
  return node;
}

function clearSvg() {
  [...svg.children].forEach((node) => {
    if (!["title", "desc"].includes(node.localName)) {
      node.remove();
    }
  });
}

function addDefs() {
  const defs = el("defs");
  defs.append(
    el("linearGradient", { id: "screenGradient", x1: "0", x2: "1" }, [
      el("stop", { offset: "0%", "stop-color": "#1f2937" }),
      el("stop", { offset: "100%", "stop-color": "#32475c" }),
    ]),
    el("linearGradient", { id: "chipGradient", x1: "0", x2: "1", y1: "0", y2: "1" }, [
      el("stop", { offset: "0%", "stop-color": "#d9f3ff" }),
      el("stop", { offset: "100%", "stop-color": "#b7dfc6" }),
    ])
  );
  svg.append(defs);
}

function drawBackground(title, subtitle = "记住波形，找出气味线索") {
  svg.append(
    el("rect", { x: 0, y: 0, width: 920, height: 520, fill: "#fbfaf5" }),
    text(title, 42, 56, "label"),
    text(subtitle, 42, 86, "small-label")
  );
}

function wavePoints(scent, x, y, width, height, steps = 56, phase = 0) {
  const rawValues = [];
  let maxAbs = 1;
  for (let i = 0; i <= steps; i += 1) {
    const progress = i / steps;
    const input = progress * 6.2 + phase;
    const raw = scent.wave(input);
    rawValues.push(raw);
    maxAbs = Math.max(maxAbs, Math.abs(raw));
  }

  const points = [];
  const scale = Math.min(1, (height * 0.42) / maxAbs);
  for (let i = 0; i <= steps; i += 1) {
    const progress = i / steps;
    const center = y + height / 2;
    points.push([x + progress * width, center + rawValues[i] * scale]);
  }
  return points;
}

function pathData(points) {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point[0]} ${point[1]}`).join(" ");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function scentLabel(scent) {
  return `${scent.id} ${scent.name}`;
}

function answerLabel(scent) {
  return scent.name;
}

function drawWave(scent, x, y, width, height, phase = 0, thick = 5) {
  svg.append(el("rect", { x, y, width, height, rx: 8, fill: "#ffffff", stroke: "#d8d3c2", "stroke-width": 3 }));
  for (let i = 1; i < 4; i += 1) {
    const gridY = y + (height / 4) * i;
    svg.append(el("line", { x1: x + 10, y1: gridY, x2: x + width - 10, y2: gridY, stroke: "#e8e4d7", "stroke-width": 2 }));
  }
  svg.append(el("path", { d: pathData(wavePoints(scent, x + 18, y + 16, width - 36, height - 32, 72, phase)), fill: "none", stroke: scent.color, "stroke-width": thick, "stroke-linecap": "round", "stroke-linejoin": "round" }));
}

function drawMoleculeShape(scent, x, y, size = 38, label = "") {
  const group = el("g", { class: "charge", transform: `translate(${x} ${y})` });
  if (scent.shape === "triangle") {
    group.append(el("polygon", { points: `0 ${-size} ${size * 0.9} ${size * 0.65} ${-size * 0.9} ${size * 0.65}`, fill: scent.color, stroke: "#ffffff", "stroke-width": 5 }));
  }
  if (scent.shape === "circle") {
    group.append(el("circle", { cx: 0, cy: 0, r: size * 0.78, fill: scent.color, stroke: "#ffffff", "stroke-width": 5 }));
  }
  if (scent.shape === "diamond") {
    group.append(el("polygon", { points: `0 ${-size} ${size} 0 0 ${size} ${-size} 0`, fill: scent.color, stroke: "#ffffff", "stroke-width": 5 }));
  }
  if (scent.shape === "star") {
    const points = [];
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? size : size * 0.45;
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      points.push(`${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`);
    }
    group.append(el("polygon", { points: points.join(" "), fill: scent.color, stroke: "#ffffff", "stroke-width": 5 }));
  }
  if (scent.shape === "hexagon") {
    const points = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 6 + i * Math.PI / 3;
      points.push(`${Math.cos(angle) * size} ${Math.sin(angle) * size}`);
    }
    group.append(el("polygon", { points: points.join(" "), fill: scent.color, stroke: "#ffffff", "stroke-width": 5 }));
  }
  group.append(el("circle", { cx: size * 0.45, cy: -size * 0.45, r: size * 0.24, fill: scent.accent, stroke: "#ffffff", "stroke-width": 3 }));
  if (label) {
    group.append(text(label, -32, size + 28, "small-label"));
  }
  return group;
}

function drawGrooveShape(shape, x, y, size = 28) {
  const attrs = { fill: "#fffdf8", stroke: "#6b7280", "stroke-width": 4 };
  if (shape === "triangle") {
    return el("polygon", { points: `${x} ${y - size} ${x + size * 0.9} ${y + size * 0.65} ${x - size * 0.9} ${y + size * 0.65}`, ...attrs });
  }
  if (shape === "circle") {
    return el("circle", { cx: x, cy: y, r: size * 0.8, ...attrs });
  }
  if (shape === "diamond") {
    return el("polygon", { points: `${x} ${y - size} ${x + size} ${y} ${x} ${y + size} ${x - size} ${y}`, ...attrs });
  }
  if (shape === "hexagon") {
    const points = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 6 + i * Math.PI / 3;
      points.push(`${x + Math.cos(angle) * size} ${y + Math.sin(angle) * size}`);
    }
    return el("polygon", { points: points.join(" "), ...attrs });
  }
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? size : size * 0.45;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    points.push(`${x + Math.cos(angle) * radius} ${y + Math.sin(angle) * radius}`);
  }
  return el("polygon", { points: points.join(" "), ...attrs });
}

function drawProteinSlot(shape, x, y, label, state = "normal") {
  const stroke = state === "match" ? "#3fa66b" : state === "mismatch" ? "#e45d4f" : "#8bc79d";
  svg.append(el("rect", { x, y, width: 128, height: 150, rx: 8, fill: "#eaf8f0", stroke, "stroke-width": state === "match" ? 5 : 4, class: "soft-shadow" }));
  svg.append(drawGrooveShape(shape, x + 64, y + 70, 30));
  svg.append(text(label, x + 26, y + 130, "tiny-label"));
  if (state === "mismatch") {
    svg.append(el("line", { x1: x + 34, y1: y + 32, x2: x + 94, y2: y + 104, stroke: "#e45d4f", "stroke-width": 7, "stroke-linecap": "round" }));
    svg.append(el("line", { x1: x + 94, y1: y + 32, x2: x + 34, y2: y + 104, stroke: "#e45d4f", "stroke-width": 7, "stroke-linecap": "round" }));
  }
}

function drawPhospholipidBilayer(x, y, width) {
  svg.append(el("rect", { x, y: y + 20, width, height: 78, rx: 8, fill: "#eef8f2", stroke: "#b7dfc6", "stroke-width": 3 }));
  for (let i = 0; i < 18; i += 1) {
    const px = x + 22 + i * ((width - 44) / 17);
    svg.append(el("line", { x1: px - 5, y1: y + 32, x2: px - 5, y2: y + 58, stroke: "#8bc79d", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.append(el("line", { x1: px + 5, y1: y + 32, x2: px + 5, y2: y + 58, stroke: "#8bc79d", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.append(el("line", { x1: px - 5, y1: y + 86, x2: px - 5, y2: y + 60, stroke: "#8bc79d", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.append(el("line", { x1: px + 5, y1: y + 86, x2: px + 5, y2: y + 60, stroke: "#8bc79d", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.append(el("circle", { cx: px, cy: y + 24, r: 10, fill: "#f7c948", stroke: "#ffffff", "stroke-width": 3 }));
    svg.append(el("circle", { cx: px, cy: y + 94, r: 10, fill: "#f7c948", stroke: "#ffffff", "stroke-width": 3 }));
  }
  svg.append(text("磷脂双分子膜", x + 10, y - 10, "small-label"));
}

function drawEmbeddedProtein(slot, active, open = 0) {
  const stroke = active ? "#3fa66b" : "#6fa3b5";
  if (active) {
    svg.append(el("rect", { x: slot.cx - 42, y: 198, width: 84, height: 134, rx: 28, fill: "#eef8f2", stroke: "#b7dfc6", "stroke-width": 3 }));
    svg.append(el("rect", { x: slot.cx - 38 - open * 18, y: 198, width: 32, height: 134, rx: 18, fill: "#d9f3ff", stroke, "stroke-width": 5, class: "soft-shadow" }));
    svg.append(el("rect", { x: slot.cx + 6 + open * 18, y: 198, width: 32, height: 134, rx: 18, fill: "#d9f3ff", stroke, "stroke-width": 5, class: "soft-shadow" }));
    svg.append(el("path", { d: `M${slot.cx} 226 L${slot.cx} 322`, fill: "none", stroke: "#ffffff", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.78 }));
  } else {
    svg.append(el("rect", { x: slot.cx - 34, y: 198, width: 68, height: 134, rx: 28, fill: "#e9f7fb", stroke, "stroke-width": 4, class: "soft-shadow" }));
  }
  svg.append(drawGrooveShape(slot.shape, slot.cx, 218, 18));
  svg.append(text(slot.label, slot.cx - 34, 366, "tiny-label"));
}

function drawStudyCard(scent, index, x, y, phase) {
  svg.append(el("rect", { x, y, width: 390, height: 174, rx: 8, fill: "#fffdf8", stroke: "#d8d3c2", "stroke-width": 3, class: "soft-shadow" }));
  svg.append(drawMoleculeShape(scent, x + 62, y + 74, 30, scent.name));
  drawWave(scent, x + 128, y + 38, 224, 86, phase, 5);
  svg.append(text(scent.hint, x + 24, y + 148, "tiny-label"));
  svg.append(text(`${scent.id} 档案`, x + 24, y + 28, "tiny-label"));
}

function drawUnknownCaseCard(caseIndex, x, y) {
  const selected = selectedCase === caseIndex;
  const card = el("g", { "data-case": String(caseIndex), style: "cursor: pointer" });
  card.append(
    el("rect", { x, y, width: 360, height: 150, rx: 8, fill: selected ? "#fff4bf" : "#fffdf8", stroke: selected ? "#f7c948" : "#d8d3c2", "stroke-width": selected ? 5 : 3, class: "soft-shadow" }),
    el("rect", { x: x + 24, y: y + 28, width: 96, height: 96, rx: 8, fill: "#1f2937", stroke: "#32475c", "stroke-width": 4 }),
    text("?", x + 55, y + 94, "mystery-label", { style: "fill: #ffffff" }),
    text(`未知香味 ${caseIndex + 1}`, x + 154, y + 86, "card-title")
  );
  svg.append(card);
}

function sensorBody(x, y, width = 230, height = 132) {
  const group = el("g", { class: "soft-shadow" });
  group.append(
    el("rect", { x, y, width, height, rx: 8, fill: "url(#chipGradient)", stroke: "#497588", "stroke-width": 4 }),
    el("rect", { x: x + 22, y: y + 22, width: width - 44, height: 46, rx: 8, fill: "#fffdf8", stroke: "#6fa3b5", "stroke-width": 3 }),
    text("生物识别层", x + 48, y + 53, "small-label")
  );
  for (let i = 0; i < 7; i += 1) {
    group.append(el("rect", { x: x + 24 + i * 29, y: y + height, width: 11, height: 26, rx: 3, fill: "#7a8797" }));
  }
  return group;
}

function drawStudyMode(t) {
  drawBackground("第 1 步：记住 4 种香味波形", "每一种香味都有自己的分子形状和电信号指纹");
  drawStudyCard(scents[0], 0, 48, 116, 0);
  drawStudyCard(scents[1], 1, 482, 116, 0);
  drawStudyCard(scents[2], 2, 48, 320, 0);
  drawStudyCard(scents[3], 3, 482, 320, 0);
}

function drawQuizMode(t) {
  drawBackground("气味大侦探", "先从 4 张未知香味卡片中选一张，再根据信号猜真实香味");

  if (selectedCase === null) {
    drawUnknownCaseCard(0, 68, 128);
    drawUnknownCaseCard(1, 492, 128);
    drawUnknownCaseCard(2, 68, 318);
    drawUnknownCaseCard(3, 492, 318);
    svg.append(text("请选择一张香味卡", 322, 118, "prompt-label"));
    return;
  }

  const scent = scents[challengeIndex];
  svg.append(text(`已选：未知香味 ${selectedCase + 1}`, 64, 118, "small-label"));
  svg.append(el("rect", { x: 62, y: 125, width: 510, height: 290, rx: 8, fill: "url(#screenGradient)", stroke: "#17202a", "stroke-width": 6, class: "soft-shadow" }));
  svg.append(text("神秘波形", 95, 170, "label", { style: "fill: #ffffff" }));
  drawWave(scent, 102, 205, 420, 138, 0, 7);
  svg.append(text("这是什么香味？", 184, 384, "label", { style: "fill: #ffffff" }));

  svg.append(el("rect", { x: 626, y: 150, width: 236, height: 236, rx: 8, fill: "#fffdf8", stroke: "#d8d3c2", "stroke-width": 3, class: "soft-shadow" }));
  svg.append(text("请小侦探口头回答", 650, 204, "label"));
  svg.append(text("它是花露水、茉莉花、", 654, 252, "small-label"));
  svg.append(text("桂花香，还是薰衣草？", 654, 286, "small-label"));
  svg.append(text("说出理由后再揭晓", 654, 340, "small-label"));
  drawSelectedAnswerMessage(false);
}

function drawAnswerMode(t) {
  const scent = scents[challengeIndex];
  drawBackground("第 3 步：揭晓答案", "把神秘波形和香味档案放在一起比较");
  svg.append(el("rect", { x: 64, y: 128, width: 360, height: 270, rx: 8, fill: "#fffdf8", stroke: "#d8d3c2", "stroke-width": 3, class: "soft-shadow" }));
  svg.append(text("刚才的神秘波形", 108, 172, "small-label"));
  drawWave(scent, 102, 202, 285, 118, 0, 6);
  svg.append(drawMoleculeShape(scent, 247, 366, 30, ""));

  svg.append(el("rect", { x: 496, y: 128, width: 360, height: 270, rx: 8, fill: "#fffdf8", stroke: scent.color, "stroke-width": 5, class: "soft-shadow" }));
  svg.append(text(`答案：${answerLabel(scent)}`, 584, 176, "label"));
  drawWave(scent, 535, 208, 285, 118, 0, 6);
  svg.append(text(scent.hint, 532, 366, "small-label"));
  svg.append(el("path", { d: "M430 260 C458 245 468 245 492 260", fill: "none", stroke: "#3fa66b", "stroke-width": 8, "stroke-linecap": "round" }));
  drawSelectedAnswerMessage(true);
}

function drawScienceMode(t) {
  drawBackground("知识小站：膜蛋白镶嵌在磷脂双分子膜上", "四个膜蛋白分别对应四种分子形状，匹配后从上到下通过");
  const scent = scents[(Math.floor(t * 0.35) + challengeIndex) % scents.length];
  const slots = [
    { shape: "triangle", cx: 150, label: "花露水" },
    { shape: "circle", cx: 290, label: "茉莉花" },
    { shape: "diamond", cx: 430, label: "桂花香" },
    { shape: "hexagon", cx: 570, label: "薰衣草" },
  ];
  const activeSlot = slots.find((slot) => slot.shape === scent.shape);
  const cycle = (t * 0.22) % 1;
  const approach = clamp(cycle / 0.34, 0, 1);
  const open = clamp((cycle - 0.28) / 0.18, 0, 1) * clamp((0.88 - cycle) / 0.2, 0, 1);
  const pass = clamp((cycle - 0.42) / 0.28, 0, 1);
  const release = clamp((cycle - 0.7) / 0.16, 0, 1);
  const moleculeX = activeSlot.cx + Math.sin(t * 1.8) * (cycle < 0.34 ? 8 : 2);
  const moleculeY = cycle < 0.42 ? 92 + approach * 126 : 218 + pass * 124 + release * 36;
  const stageText = cycle < 0.28 ? "1. 分子从膜外靠近" : cycle < 0.46 ? "2. 分子结合，膜蛋白通道打开" : cycle < 0.72 ? "3. 分子从上到下穿过通道" : "4. 从另一端释放分子，通道再关闭";

  svg.append(text(stageText, 70, 124, "label"));
  drawPhospholipidBilayer(70, 208, 570);
  slots.forEach((slot) => drawEmbeddedProtein(slot, slot.shape === scent.shape, slot.shape === scent.shape ? open : 0));

  svg.append(drawMoleculeShape(scent, 760, 286, 28, ""));
  svg.append(text("当前分子形状", 704, 350, "small-label"));
  svg.append(drawMoleculeShape(scent, moleculeX, moleculeY, 27, ""));
  svg.append(text("结合后打开，通过后关闭", 238, 410, "small-label"));
  if (cycle > 0.7) {
    svg.append(text("释放", activeSlot.cx - 22, 404, "tiny-label"));
  }

  if (cycle > 0.68) {
    svg.append(el("path", { d: `M${activeSlot.cx} 376 C${activeSlot.cx + 92} 398 622 228 682 178`, fill: "none", stroke: "#596579", "stroke-width": 11, "stroke-linecap": "round" }));
    for (let i = 0; i < 5; i += 1) {
      const pulse = clamp((cycle - 0.7) / 0.28, 0, 1);
      const y = 376 - ((pulse * 176 + i * 34) % 124);
      const x = activeSlot.cx + Math.sin((376 - y) / 124 * Math.PI) * (682 - activeSlot.cx) * 0.52;
      svg.append(el("circle", { cx: x, cy: y, r: 8, fill: i % 2 ? scent.accent : scent.color, stroke: "#ffffff", "stroke-width": 3, class: "charge" }));
    }
  }

  svg.append(el("rect", { x: 680, y: 116, width: 188, height: 138, rx: 8, fill: "url(#screenGradient)", stroke: "#17202a", "stroke-width": 5, class: "soft-shadow" }));
  svg.append(text("波形出现", 720, 151, "small-label", { style: "fill: #ffffff" }));
  if (cycle > 0.78) {
    svg.append(el("path", { d: pathData(wavePoints(scent, 706, 174, 132, 56, 42, 0)), fill: "none", stroke: scent.accent, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  }
  svg.append(text("四个膜蛋白", 330, 460, "label"));
  svg.append(text("出现波形", 652, 460, "label"));
}

function drawSelectedAnswerMessage(withAnswer) {
  if (withAnswer) {
    svg.append(text(`答案是：${answerLabel(scents[challengeIndex])}`, 356, 480, "small-label", { style: "fill: #2474d6" }));
    return;
  }
  svg.append(text("请小朋友口头说出答案，再点击揭晓答案", 242, 480, "small-label"));
}

const renderers = {
  study: drawStudyMode,
  quiz: drawQuizMode,
  answer: drawAnswerMode,
  science: drawScienceMode,
};

function render() {
  clearSvg();
  addDefs();
  renderers[mode](time);
}

function updateLesson() {
  const lesson = lessons[mode];
  lessonKicker.textContent = lesson.number;
  lessonHeading.textContent = lesson.heading;
  lessonBody.textContent = lesson.body;
  factText.textContent = lesson.fact;
  talkingPoints.replaceChildren(...lesson.points.map((point) => {
    const item = document.createElement("li");
    item.textContent = point;
    return item;
  }));
}

function updateStatus() {
  if (mode === "study") {
    statusText.textContent = "学习中";
    statusDot.style.background = "var(--green)";
  } else if (mode === "quiz") {
    statusText.textContent = "侦探中";
    statusDot.style.background = "var(--yellow)";
  } else if (mode === "answer") {
    statusText.textContent = "已揭晓";
    statusDot.style.background = "var(--blue)";
  } else {
    statusText.textContent = "知识小站";
    statusDot.style.background = "var(--cyan)";
  }
}

function updateRevealButton() {
  revealBtn.hidden = mode !== "quiz" && mode !== "answer";
  revealBtn.disabled = mode === "quiz" && selectedCase === null;
  backBtn.hidden = !(mode === "answer" || (mode === "quiz" && selectedCase !== null));
  if (mode !== "answer") {
    revealBtn.textContent = "揭晓答案";
  }
}

function setMode(nextMode) {
  if (nextMode === "answer" && selectedCase === null) {
    nextMode = "quiz";
  }
  mode = nextMode;
  if (mode === "answer") {
    answerShown = true;
  }
  tabs.forEach((tab) => {
    const isActive = tab.dataset.mode === mode || (mode === "answer" && tab.dataset.mode === "quiz");
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });
  updateLesson();
  updateStatus();
  updateRevealButton();
  render();
}

function enterDetectiveMode() {
  selectedCase = null;
  answerShown = false;
  time = 0;
  setMode("quiz");
}

function selectUnknownCase(caseIndex) {
  selectedCase = caseIndex;
  challengeIndex = caseOrder[caseIndex];
  answerShown = false;
  time = 0;
  updateRevealButton();
  render();
}

function findCaseCard(node) {
  let current = node;
  while (current && current !== svg) {
    if (current.dataset && current.dataset.case !== undefined) {
      return current;
    }
    current = current.parentNode;
  }
  return null;
}

function revealAnswer() {
  if (selectedCase === null) {
    setMode("quiz");
    return;
  }
  answerShown = true;
  revealBtn.textContent = `答案：${answerLabel(scents[challengeIndex])}`;
  setMode("answer");
}

function returnToDetectiveHome() {
  selectedCase = null;
  answerShown = false;
  time = 0;
  setMode("quiz");
}

function tick(now) {
  const delta = Math.min(64, now - previousTime) / 1000;
  previousTime = now;
  if (mode === "science") {
    time += delta * speed;
    render();
  }
  requestAnimationFrame(tick);
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    if (tab.dataset.mode === "quiz") {
      enterDetectiveMode();
      return;
    }
    setMode(tab.dataset.mode);
  });
});

svg.addEventListener("pointerdown", (event) => {
  if (mode !== "quiz" || selectedCase !== null) {
    return;
  }
  const card = findCaseCard(event.target);
  if (card) {
    event.preventDefault();
    const caseIndex = Number(card.dataset.case);
    selectUnknownCase(caseIndex);
  }
});

revealBtn.addEventListener("click", revealAnswer);
backBtn.addEventListener("click", returnToDetectiveHome);
speedRange.addEventListener("input", () => {
  speed = Number(speedRange.value);
});

updateLesson();
updateStatus();
updateRevealButton();
render();
requestAnimationFrame(tick);
