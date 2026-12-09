const constructs = [
  { id: "CC", name: "Cultura del cambio", description: "Prácticas y disposiciones que pueden facilitar el aprendizaje y la adaptación colectiva.", x: 100, y: 82 },
  { id: "RC", name: "Resistencia al cambio", description: "Tensiones o barreras que pueden dificultar la adopción de nuevas prácticas.", x: 100, y: 182 },
  { id: "INF", name: "Infraestructura", description: "Recursos y capacidades técnicas que permiten operar y sostener el sistema.", x: 100, y: 282 },
  { id: "DQ", name: "Calidad y gobernanza de datos", description: "Disponibilidad, consistencia y gestión de los datos utilizados para decidir.", x: 100, y: 402 },
  { id: "AT", name: "Adopción tecnológica", description: "Integración y uso de tecnología por las personas y procesos del sistema.", x: 365, y: 130 },
  { id: "ROB", name: "Robustez", description: "Capacidad del sistema para mantener o recuperar su funcionamiento ante perturbaciones.", x: 365, y: 310 },
  { id: "MS", name: "Modelado sistémico", description: "Representación explícita de componentes, relaciones, estados y límites.", x: 365, y: 410 },
  { id: "DP", name: "Desempeño de procesos", description: "Resultados observables de los procesos dentro del sistema.", x: 610, y: 205 },
  { id: "CD", name: "Calidad de decisión", description: "Pertinencia y fundamento de las decisiones tomadas en el sistema.", x: 610, y: 405 },
  { id: "TD", name: "Transformación digital", description: "Cambio sistémico que integra capacidades, procesos, datos y tecnología.", x: 815, y: 275 },
];

const hypotheses = [
  { id: "H1", source: "CC", target: "AT", sign: 1 },
  { id: "H2", source: "RC", target: "AT", sign: -1 },
  { id: "H3", source: "INF", target: "AT", sign: 1 },
  { id: "H4", source: "INF", target: "ROB", sign: 1 },
  { id: "H5", source: "ROB", target: "DP", sign: 1 },
  { id: "H6", source: "AT", target: "DP", sign: 1 },
  { id: "H7", source: "DQ", target: "CD", sign: 1 },
  { id: "H8", source: "MS", target: "CD", sign: 1 },
  { id: "H9", source: "AT", target: "TD", sign: 1 },
  { id: "H10", source: "DP", target: "TD", sign: 1 },
  { id: "H11", source: "CD", target: "TD", sign: 1 },
  { id: "H12", source: "ROB", target: "TD", sign: 1 },
];

const graph = document.querySelector("#systemGraph");
const svgNamespace = "http://www.w3.org/2000/svg";
const nodeById = new Map(constructs.map((node) => [node.id, node]));
const activeNodeLabel = document.querySelector("#nodeName");
const activeNodeCode = document.querySelector("#nodeCode");
const activeNodeDescription = document.querySelector("#nodeDescription");
const activeNodeConnections = document.querySelector("#nodeConnections");

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

function renderGraph() {
  const defs = createSvgElement("defs");
  const marker = createSvgElement("marker", {
    id: "graphArrow",
    markerWidth: "8",
    markerHeight: "8",
    refX: "7",
    refY: "4",
    orient: "auto",
    markerUnits: "strokeWidth",
  });
  marker.append(createSvgElement("path", { d: "M0,0 L8,4 L0,8 Z", fill: "#718b5f" }));
  const negativeMarker = createSvgElement("marker", {
    id: "graphArrowNegative",
    markerWidth: "8",
    markerHeight: "8",
    refX: "7",
    refY: "4",
    orient: "auto",
    markerUnits: "strokeWidth",
  });
  negativeMarker.append(createSvgElement("path", { d: "M0,0 L8,4 L0,8 Z", fill: "#cb7561" }));
  defs.append(marker, negativeMarker);
  graph.append(defs);

  const edgeLayer = createSvgElement("g", { "aria-hidden": "true" });
  for (const hypothesis of hypotheses) {
    const source = nodeById.get(hypothesis.source);
    const target = nodeById.get(hypothesis.target);
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const distance = Math.hypot(dx, dy);
    const unitX = dx / distance;
    const unitY = dy / distance;
    const startX = source.x + unitX * 28;
    const startY = source.y + unitY * 28;
    const endX = target.x - unitX * 32;
    const endY = target.y - unitY * 32;
    const path = createSvgElement("path", {
      d: `M ${startX} ${startY} L ${endX} ${endY}`,
      class: `edge ${hypothesis.sign < 0 ? "negative" : "positive"}`,
      "data-source": hypothesis.source,
      "data-target": hypothesis.target,
      "marker-end": `url(#${hypothesis.sign < 0 ? "graphArrowNegative" : "graphArrow"})`,
    });
    const label = createSvgElement("text", {
      x: (startX + endX) / 2,
      y: (startY + endY) / 2 - 5,
      class: "edge-label",
      "text-anchor": "middle",
    });
    label.textContent = hypothesis.id;
    edgeLayer.append(path, label);
  }
  graph.append(edgeLayer);

  const nodeLayer = createSvgElement("g");
  for (const node of constructs) {
    const group = createSvgElement("g", {
      class: "graph-node",
      transform: `translate(${node.x} ${node.y})`,
      tabindex: "0",
      role: "button",
      "aria-label": `${node.id}: ${node.name}`,
      "data-node": node.id,
    });
    const circle = createSvgElement("circle", { r: "25" });
    const label = createSvgElement("text", { y: "4" });
    label.textContent = node.id;
    group.append(circle, label);
    group.addEventListener("click", () => selectNode(node.id));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectNode(node.id);
      }
    });
    nodeLayer.append(group);
  }
  graph.append(nodeLayer);
}

function selectNode(nodeId) {
  const node = nodeById.get(nodeId);
  const related = hypotheses.filter((edge) => edge.source === nodeId || edge.target === nodeId);
  const relatedIds = new Set(related.map((edge) => edge.id));

  activeNodeCode.textContent = `NODO / ${node.id}`;
  activeNodeLabel.textContent = node.name;
  activeNodeDescription.textContent = node.description;
  activeNodeConnections.textContent = `${related.length} hipótesis`;

  graph.querySelectorAll(".graph-node").forEach((element) => {
    const isActive = element.getAttribute("data-node") === nodeId;
    const isConnected = related.some((edge) => edge.source === element.getAttribute("data-node") || edge.target === element.getAttribute("data-node"));
    element.classList.toggle("is-active", isActive);
    element.classList.toggle("is-muted", !isActive && !isConnected);
  });
  graph.querySelectorAll(".edge").forEach((element) => {
    const isRelated = relatedIds.has(hypotheses.find((edge) => edge.source === element.dataset.source && edge.target === element.dataset.target)?.id);
    element.classList.toggle("is-highlighted", isRelated);
    element.classList.toggle("is-muted", !isRelated);
  });
}

const matrixTable = document.querySelector("#matrixTable");
const matrixExplainer = document.querySelector("#matrixExplainer");
let matrixMode = "adjacency";

function renderMatrix() {
  const adjacency = new Map(hypotheses.map((edge) => [`${edge.source}:${edge.target}`, 1]));
  const signs = new Map(hypotheses.map((edge) => [`${edge.source}:${edge.target}`, edge.sign]));
  const tableHead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.scope = "col";
  corner.textContent = "i → j";
  headerRow.append(corner);

  for (const node of constructs) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = node.id;
    cell.title = node.name;
    headerRow.append(cell);
  }
  tableHead.append(headerRow);

  const tableBody = document.createElement("tbody");
  for (const source of constructs) {
    const row = document.createElement("tr");
    const rowHeader = document.createElement("th");
    rowHeader.scope = "row";
    rowHeader.textContent = source.id;
    rowHeader.title = source.name;
    row.append(rowHeader);

    for (const target of constructs) {
      const key = `${source.id}:${target.id}`;
      const value = matrixMode === "adjacency" ? adjacency.get(key) ?? 0 : signs.get(key) ?? 0;
      const cell = document.createElement("td");
      cell.textContent = matrixMode === "adjacency" ? String(value) : value > 0 ? "+1" : String(value);
      cell.classList.toggle("is-empty", value === 0);
      cell.classList.toggle("is-positive", value > 0);
      cell.classList.toggle("is-negative", value < 0);
      cell.setAttribute("aria-label", `${source.id} hacia ${target.id}: ${value}`);
      row.append(cell);
    }
    tableBody.append(row);
  }

  matrixTable.replaceChildren(tableHead, tableBody);
  matrixExplainer.textContent = matrixMode === "adjacency"
    ? "A[i,j] = 1 indica una arista desde el origen i hacia el destino j; 0 indica que no hay una relación propuesta en esta estructura."
    : "S[i,j] expresa el signo propuesto para la relación i → j: +1, −1 o 0 si no aparece una arista.";
}

document.querySelectorAll(".matrix-mode").forEach((button) => {
  button.addEventListener("click", () => {
    matrixMode = button.dataset.mode;
    document.querySelectorAll(".matrix-mode").forEach((option) => {
      const active = option === button;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-pressed", String(active));
    });
    renderMatrix();
  });
});

const ratioValue = document.querySelector("#ratioValue");
const ratioReference = document.querySelector("#ratioReference");
const ratioUnit = document.querySelector("#ratioUnit");
const ratioOutput = document.querySelector("#ratioOutput");
const ratioEquation = document.querySelector("#ratioEquation");
const ratioMessage = document.querySelector("#ratioMessage");
const ratioBar = document.querySelector("#ratioBar");

function updateRatio() {
  const value = Number(ratioValue.value);
  const reference = Number(ratioReference.value);
  const hasValues = ratioValue.value.trim() !== "" && ratioReference.value.trim() !== "";
  if (!hasValues || !Number.isFinite(value) || !Number.isFinite(reference) || reference === 0) {
    ratioOutput.textContent = "—";
    ratioEquation.textContent = "Revisa los valores y usa una referencia distinta de cero.";
    ratioMessage.textContent = "No se puede calcular una razón con estos valores.";
    ratioMessage.classList.add("is-error");
    ratioBar.style.width = "0%";
    return;
  }

  const ratio = value / reference;
  if (!Number.isFinite(ratio)) {
    ratioOutput.textContent = "—";
    ratioEquation.textContent = "La razón queda fuera del rango numérico.";
    ratioMessage.textContent = "Usa valores cuya división produzca un resultado finito.";
    ratioMessage.classList.add("is-error");
    ratioBar.style.width = "0%";
    return;
  }

  ratioOutput.textContent = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 3 }).format(ratio);
  ratioEquation.textContent = `${ratioValue.value} ${ratioUnit.value} ÷ ${ratioReference.value} ${ratioUnit.value}`;
  ratioMessage.textContent = "Una razón sin unidades; su interpretación depende de la referencia elegida.";
  ratioMessage.classList.remove("is-error");
  ratioBar.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
}

[ratioValue, ratioReference, ratioUnit].forEach((input) => input.addEventListener("input", updateRatio));

const weekDays = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const weekStates = weekDays.flatMap((day, index) => [
  { code: `D${index + 1}`, day, period: "día", kind: "day" },
  { code: `N${index + 1}`, day, period: "noche", kind: "night" },
]);
const weeklyCycle = document.querySelector("#weeklyCycle");
const weekStepValue = document.querySelector("#weekStepValue");
const cycleDescription = document.querySelector("#cycleDescription");
const weekPlayButton = document.querySelector("#weekPlayButton");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentWeekIndex = 0;
let weekPlaybackTimer = null;
if (motionPreference.matches) {
  weekPlayButton.textContent = "Avanzar un paso";
}

function renderWeeklyCycle() {
  weeklyCycle.replaceChildren();
  weekStates.forEach((state, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `week-state${state.kind === "night" ? " night" : ""}`;
    button.setAttribute("aria-pressed", String(index === currentWeekIndex));
    button.setAttribute("aria-label", `${state.code}, ${state.day}, ${state.period}`);
    const code = document.createElement("strong");
    code.textContent = state.code;
    const day = document.createElement("span");
    day.textContent = state.day.slice(0, 3);
    const period = document.createElement("i");
    period.textContent = state.period;
    button.append(code, day, period);
    button.addEventListener("click", () => {
      currentWeekIndex = index;
      updateWeeklyCycle();
    });
    weeklyCycle.append(button);
  });
  updateWeeklyCycle();
}

function updateWeeklyCycle() {
  const activeState = weekStates[currentWeekIndex];
  weeklyCycle.querySelectorAll(".week-state").forEach((button, index) => {
    const active = index === currentWeekIndex;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  weekStepValue.textContent = `${String(currentWeekIndex + 1).padStart(2, "0")} / 14`;
  cycleDescription.textContent = `${activeState.day} · ${activeState.period} (${activeState.code}). La secuencia vuelve a D1 después de N7.`;
}

function stopWeekPlayback() {
  if (weekPlaybackTimer !== null) {
    window.clearInterval(weekPlaybackTimer);
    weekPlaybackTimer = null;
  }
  weekPlayButton.textContent = "Animar ciclo";
  weekPlayButton.setAttribute("aria-pressed", "false");
}

function advanceWeekState() {
  currentWeekIndex = (currentWeekIndex + 1) % weekStates.length;
  updateWeeklyCycle();
}

document.querySelector("#weekNextButton").addEventListener("click", advanceWeekState);
document.querySelector("#weekResetButton").addEventListener("click", () => {
  stopWeekPlayback();
  currentWeekIndex = 0;
  updateWeeklyCycle();
});
weekPlayButton.addEventListener("click", () => {
  if (motionPreference.matches) {
    advanceWeekState();
    return;
  }
  if (weekPlaybackTimer !== null) {
    stopWeekPlayback();
    return;
  }
  weekPlayButton.textContent = "Pausar";
  weekPlayButton.setAttribute("aria-pressed", "true");
  weekPlaybackTimer = window.setInterval(advanceWeekState, 800);
});

const cubeMonths = [
  { name: "Enero", label: "A" },
  { name: "Febrero", label: "A−" },
  { name: "Marzo", label: "B" },
  { name: "Abril", label: "B−" },
  { name: "Mayo", label: "C" },
  { name: "Junio", label: "C−" },
  { name: "Julio", label: "D" },
  { name: "Agosto", label: "D−" },
  { name: "Septiembre", label: "E" },
  { name: "Octubre", label: "E−" },
  { name: "Noviembre", label: "F" },
  { name: "Diciembre", label: "F−" },
];
const cubeLayer = document.querySelector("#cubeLayer");
const cubeMonth = document.querySelector("#cubeMonth");
const cubeLabel = document.querySelector("#cubeLabel");
const cubeRotateButton = document.querySelector("#cubeRotateButton");
const cubeVertices = [];

for (let zeroAxis = 0; zeroAxis < 3; zeroAxis += 1) {
  const otherAxes = [0, 1, 2].filter((axis) => axis !== zeroAxis);
  for (const firstSign of [-1, 1]) {
    for (const secondSign of [-1, 1]) {
      const point = [0, 0, 0];
      point[otherAxes[0]] = firstSign;
      point[otherAxes[1]] = secondSign;
      cubeVertices.push(point);
    }
  }
}

const cubeEdges = [];
for (let first = 0; first < cubeVertices.length; first += 1) {
  for (let second = first + 1; second < cubeVertices.length; second += 1) {
    const distanceSquared = cubeVertices[first].reduce(
      (total, coordinate, axis) => total + (coordinate - cubeVertices[second][axis]) ** 2,
      0,
    );
    if (distanceSquared === 2) {
      cubeEdges.push([first, second]);
    }
  }
}
if (cubeVertices.length !== 12 || cubeEdges.length !== 24) {
  throw new Error("La construcción del cuboctaedro debe producir 12 vértices y 24 aristas.");
}

let cubeAngle = -0.48;
let cubeFrame = null;
let previousFrameTime = 0;
let selectedCubeMonth = null;

function projectCubeVertex(point) {
  const tilt = -0.35;
  const rotatedX = point[0] * Math.cos(cubeAngle) + point[2] * Math.sin(cubeAngle);
  const rotatedZ = -point[0] * Math.sin(cubeAngle) + point[2] * Math.cos(cubeAngle);
  const rotatedY = point[1] * Math.cos(tilt) - rotatedZ * Math.sin(tilt);
  return {
    x: 260 + rotatedX * 88,
    y: 180 - rotatedY * 88,
    depth: rotatedZ,
  };
}

function selectCubeMonth(index) {
  selectedCubeMonth = index;
  const month = cubeMonths[index];
  cubeMonth.textContent = month.name;
  cubeLabel.textContent = `Etiqueta anual propuesta: ${month.label}. Selecciona otro vértice para recorrer el calendario.`;
  renderCuboctahedron();
}

function renderCuboctahedron() {
  const projected = cubeVertices.map(projectCubeVertex);
  const edgeLayer = createSvgElement("g", { "aria-hidden": "true" });
  const orderedEdges = [...cubeEdges].sort((first, second) =>
    (projected[first[0]].depth + projected[first[1]].depth)
      - (projected[second[0]].depth + projected[second[1]].depth));

  for (const [first, second] of orderedEdges) {
    const line = createSvgElement("line", {
      x1: projected[first].x,
      y1: projected[first].y,
      x2: projected[second].x,
      y2: projected[second].y,
      class: `cube-edge${selectedCubeMonth === null ? "" : first === selectedCubeMonth || second === selectedCubeMonth ? " is-highlighted" : " is-muted"}`,
    });
    edgeLayer.append(line);
  }

  const nodeLayer = createSvgElement("g");
  const orderedVertices = cubeVertices
    .map((point, index) => ({ point, index, projection: projected[index] }))
    .sort((first, second) => first.projection.depth - second.projection.depth);
  for (const { index, projection } of orderedVertices) {
    const month = cubeMonths[index];
    const group = createSvgElement("g", {
      class: `cube-node${selectedCubeMonth === index ? " is-active" : ""}`,
      transform: `translate(${projection.x} ${projection.y})`,
      tabindex: "0",
      role: "button",
      "aria-label": `${month.name}, estado anual ${month.label}`,
      "data-month-index": index,
    });
    group.append(createSvgElement("circle", { r: "14" }));
    const label = createSvgElement("text");
    label.textContent = month.name.slice(0, 3);
    group.append(label);
    group.addEventListener("click", () => selectCubeMonth(index));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectCubeMonth(index);
      }
    });
    nodeLayer.append(group);
  }
  cubeLayer.replaceChildren(edgeLayer, nodeLayer);
}

function animateCuboctahedron(timestamp) {
  if (previousFrameTime) {
    cubeAngle += (timestamp - previousFrameTime) * 0.00025;
  }
  previousFrameTime = timestamp;
  renderCuboctahedron();
  cubeFrame = window.requestAnimationFrame(animateCuboctahedron);
}

cubeRotateButton.addEventListener("click", () => {
  if (motionPreference.matches) {
    cubeAngle += Math.PI / 6;
    renderCuboctahedron();
    return;
  }
  if (cubeFrame !== null) {
    window.cancelAnimationFrame(cubeFrame);
    cubeFrame = null;
    previousFrameTime = 0;
    cubeRotateButton.textContent = "Girar modelo ↻";
    cubeRotateButton.setAttribute("aria-pressed", "false");
    return;
  }
  cubeRotateButton.textContent = "Pausar giro";
  cubeRotateButton.setAttribute("aria-pressed", "true");
  cubeFrame = window.requestAnimationFrame(animateCuboctahedron);
});

const pInput = document.querySelector("#pValue");
const qInput = document.querySelector("#qValue");
const schlafliSymbol = document.querySelector("#schlafliSymbol");
const curvatureFormula = document.querySelector("#curvatureFormula");
const curvatureType = document.querySelector("#curvatureType");
const schlafliDiagram = document.querySelector("#schlafliDiagram");

function makePolygonPoints(sides, centerX, centerY, radius) {
  return Array.from({ length: sides }, (_, index) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / sides;
    return `${centerX + Math.cos(angle) * radius},${centerY + Math.sin(angle) * radius}`;
  }).join(" ");
}

function renderSchlafli() {
  const p = Number(pInput.value);
  const q = Number(qInput.value);
  const valid = Number.isInteger(p) && Number.isInteger(q) && p >= 3 && q >= 3 && p <= 20 && q <= 20;
  if (!valid) {
    curvatureFormula.textContent = "p y q deben ser enteros entre 3 y 20.";
    curvatureType.textContent = "Entrada no válida";
    schlafliSymbol.textContent = "{p, q}";
    schlafliDiagram.replaceChildren();
    return;
  }

  const index = (p - 2) * (q - 2);
  const geometry = index < 4 ? "esférica" : index === 4 ? "euclidiana" : "hiperbólica";
  schlafliSymbol.textContent = `{${p}, ${q}}`;
  curvatureFormula.textContent = `(${p} − 2)(${q} − 2) = ${index}`;
  curvatureType.textContent = `Geometría ${geometry}`;

  const polygon = createSvgElement("polygon", {
    points: makePolygonPoints(p, 115, 112, 67),
    class: "poly-shape",
  });
  const polygonLabel = createSvgElement("text", { x: "115", y: "117" });
  polygonLabel.textContent = `p = ${p}`;
  const ring = createSvgElement("circle", {
    cx: "345",
    cy: "112",
    r: "53",
    fill: "none",
    class: "diagram-line",
  });
  const vertex = createSvgElement("circle", { cx: "345", cy: "112", r: "4", fill: "#536e50" });
  const elements = [polygon, polygonLabel, ring];
  for (let index = 0; index < q; index += 1) {
    const angle = (2 * Math.PI * index) / q - Math.PI / 2;
    const x = 345 + Math.cos(angle) * 53;
    const y = 112 + Math.sin(angle) * 53;
    elements.push(createSvgElement("line", { x1: "345", y1: "112", x2: String(x), y2: String(y), class: "diagram-line" }));
    elements.push(createSvgElement("circle", { cx: String(x), cy: String(y), r: "4", class: "q-dot" }));
  }
  elements.push(vertex);
  schlafliDiagram.replaceChildren(...elements);
}

[pInput, qInput].forEach((input) => input.addEventListener("input", renderSchlafli));

renderGraph();
renderMatrix();
renderWeeklyCycle();
renderCuboctahedron();
updateRatio();
renderSchlafli();
