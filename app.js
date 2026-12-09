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

const h6Dimensions = [
  { id: "A", name: "Arquitectura e infraestructura", color: "#ff6d1e" },
  { id: "B", name: "Procesos, desarrollo y calidad", color: "#a50070" },
  { id: "C", name: "Datos, información y funcionalidad", color: "#1238d4" },
  { id: "D", name: "Percepción, experiencia e interacción", color: "#079fc1" },
  { id: "E", name: "Identidad, necesidades y decisiones", color: "#a8cf00" },
  { id: "F", name: "Aprendizaje, adaptación y contexto", color: "#ffbd00" },
];
const weekDays = [
  { name: "Domingo", hours: "12:00:00", color: "#079fc1", x: 104, y: 170 },
  { name: "Lunes", hours: "12:00:00", color: "#03454a", x: 338, y: 72 },
  { name: "Martes", hours: "32:00:00", color: "#a8cf00", x: 572, y: 167 },
  { name: "Miércoles", hours: "52:00:00", color: "#ffc000", x: 644, y: 322 },
  { name: "Jueves", hours: "64:00:00", color: "#ff6d1e", x: 468, y: 435 },
  { name: "Viernes", hours: "96:00:00", color: "#a50070", x: 230, y: 421 },
  { name: "Sábado", hours: "00:00:00", color: "#1238d4", x: 53, y: 321 },
];
const dimensionPositions = [
  { x: 235, y: 280 },
  { x: 270, y: 164 },
  { x: 390, y: 164 },
  { x: 511, y: 280 },
  { x: 450, y: 365 },
  { x: 310, y: 366 },
];
const weekConnections = [
  [0, 0], [0, 5], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3],
  [3, 4], [4, 4], [4, 5], [5, 5], [5, 0], [6, 0], [6, 1],
];
const weekCycleEdges = document.querySelector("#weekCycleEdges");
const weekDimensionEdges = document.querySelector("#weekDimensionEdges");
const weekNodeLayer = document.querySelector("#weekNodeLayer");
const weekDimensionLayer = document.querySelector("#weekDimensionLayer");
const weekStepValue = document.querySelector("#weekStepValue");
const cycleDescription = document.querySelector("#cycleDescription");
const weekPlayButton = document.querySelector("#weekPlayButton");
const weekDayList = document.querySelector("#weekDayList");
const weekDimensionLegend = document.querySelector("#weekDimensionLegend");
const weekPlannerCount = document.querySelector("#weekPlannerCount");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentWeekIndex = 0;
let weekPlaybackTimer = null;
const weekDayPositions = weekDays.map(({ x, y }) => ({ x, y }));
const h6NodePositions = h6Dimensions.map((dimension, index) => ({
  ...dimension,
  ...dimensionPositions[index],
}));
if (motionPreference.matches) {
  weekPlayButton.textContent = "Avanzar un día";
}

function renderWeeklyGraph() {
  weekCycleEdges.replaceChildren();
  weekDimensionEdges.replaceChildren();
  weekNodeLayer.replaceChildren();
  weekDimensionLayer.replaceChildren();
  weekDayList.replaceChildren();
  weekDimensionLegend.replaceChildren();

  weekDayPositions.forEach((point, index) => {
    const nextPoint = weekDayPositions[(index + 1) % weekDayPositions.length];
    weekCycleEdges.append(createSvgElement("line", {
      x1: point.x,
      y1: point.y,
      x2: nextPoint.x,
      y2: nextPoint.y,
      class: "week-cycle-edge",
    }));
  });

  weekConnections.forEach(([dayIndex, dimensionIndex]) => {
    const day = weekDayPositions[dayIndex];
    const dimension = h6NodePositions[dimensionIndex];
    weekDimensionEdges.append(createSvgElement("line", {
      x1: day.x,
      y1: day.y,
      x2: dimension.x,
      y2: dimension.y,
      class: "week-dimension-edge",
      "data-day-index": dayIndex,
      "data-dimension-index": dimensionIndex,
    }));
  });

  weekDays.forEach((day, index) => {
    const tagBelowNode = day.y >= 400;
    const group = createSvgElement("g", {
      class: "week-day-node",
      transform: `translate(${day.x} ${day.y})`,
      tabindex: "0",
      role: "button",
      "aria-pressed": String(index === currentWeekIndex),
      "aria-label": `${day.name}, ${day.hours} horas de referencia`,
      "data-day-index": index,
    });
    group.append(createSvgElement("rect", {
      x: "-48",
      y: tagBelowNode ? "43" : "-55",
      width: "96",
      height: "19",
      rx: "2",
      class: "week-day-tag",
    }));
    const dayLabel = createSvgElement("text", {
      x: "0",
      y: tagBelowNode ? "56" : "-42",
      class: "week-day-label",
    });
    dayLabel.textContent = day.name;
    group.append(createSvgElement("circle", {
      r: "35",
      class: "week-day-circle",
      style: `--node-color: ${day.color}`,
    }));
    const hours = createSvgElement("text", { x: "0", y: "4", class: "week-day-hours" });
    hours.textContent = day.hours;
    group.append(dayLabel, hours);
    group.addEventListener("click", () => selectWeekDay(index));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectWeekDay(index);
      }
    });
    weekNodeLayer.append(group);

    const listItem = document.createElement("li");
    const dayButton = document.createElement("button");
    dayButton.type = "button";
    dayButton.className = "week-planner-day";
    dayButton.setAttribute("aria-pressed", String(index === currentWeekIndex));
    dayButton.dataset.dayIndex = String(index);
    const marker = document.createElement("i");
    marker.style.setProperty("--node-color", day.color);
    const name = document.createElement("span");
    name.textContent = day.name;
    const time = document.createElement("b");
    time.textContent = day.hours;
    dayButton.append(marker, name, time);
    dayButton.addEventListener("click", () => selectWeekDay(index));
    listItem.append(dayButton);
    weekDayList.append(listItem);
  });

  h6NodePositions.forEach((dimension, index) => {
    const group = createSvgElement("g", {
      class: "week-dimension-node",
      transform: `translate(${dimension.x} ${dimension.y})`,
      "aria-label": `Dimensión ${dimension.id}: ${dimension.name}`,
      "data-dimension-index": index,
    });
    group.append(createSvgElement("circle", {
      r: "23",
      class: "week-dimension-circle",
      style: `--node-color: ${dimension.color}`,
    }));
    const label = createSvgElement("text", { x: "0", y: "1", class: "week-dimension-label" });
    label.textContent = dimension.id;
    group.append(label);
    weekDimensionLayer.append(group);

    const chip = document.createElement("span");
    chip.className = "dimension-chip";
    chip.style.setProperty("--node-color", dimension.color);
    chip.textContent = dimension.id;
    chip.title = dimension.name;
    weekDimensionLegend.append(chip);
  });

  weekPlannerCount.textContent = `${weekDays.length} días · ${h6Dimensions.length} nodos`;
  updateWeeklyGraph();
}

function selectWeekDay(index) {
  stopWeekPlayback();
  currentWeekIndex = index;
  updateWeeklyGraph();
}

function updateWeeklyGraph() {
  const activeDay = weekDays[currentWeekIndex];
  const connectedDimensions = new Set(
    weekConnections.filter(([dayIndex]) => dayIndex === currentWeekIndex).map(([, dimensionIndex]) => dimensionIndex),
  );
  weekNodeLayer.querySelectorAll(".week-day-node").forEach((node, index) => {
    const active = index === currentWeekIndex;
    node.classList.toggle("is-active", active);
    node.setAttribute("aria-pressed", String(active));
  });
  weekDayList.querySelectorAll(".week-planner-day").forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === currentWeekIndex));
  });
  weekDimensionEdges.querySelectorAll(".week-dimension-edge").forEach((edge) => {
    edge.classList.toggle("is-highlighted", Number(edge.dataset.dayIndex) === currentWeekIndex);
  });
  weekDimensionLayer.querySelectorAll(".week-dimension-node").forEach((node, index) => {
    node.classList.toggle("is-linked", connectedDimensions.has(index));
  });
  weekStepValue.textContent = `${String(currentWeekIndex + 1).padStart(2, "0")} / 07`;
  cycleDescription.textContent = `${activeDay.name} · ${activeDay.hours} horas de referencia. Los conectores H6 son esquemáticos.`;
}

function stopWeekPlayback() {
  if (weekPlaybackTimer !== null) {
    window.clearInterval(weekPlaybackTimer);
    weekPlaybackTimer = null;
  }
  weekPlayButton.textContent = motionPreference.matches ? "Avanzar un día" : "Animar semana";
  weekPlayButton.setAttribute("aria-pressed", "false");
}

function advanceWeekState() {
  currentWeekIndex = (currentWeekIndex + 1) % weekDays.length;
  updateWeeklyGraph();
}

document.querySelector("#weekNextButton").addEventListener("click", advanceWeekState);
document.querySelector("#weekResetButton").addEventListener("click", () => {
  stopWeekPlayback();
  currentWeekIndex = 0;
  updateWeeklyGraph();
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

const monthWeekButtons = [...document.querySelectorAll(".week-count-button")];
const monthEdgeLayer = document.querySelector("#monthEdgeLayer");
const monthNodeLayer = document.querySelector("#monthNodeLayer");
const monthlyGraph = document.querySelector("#monthlyGraph");
const monthStepDescription = document.querySelector("#monthStepDescription");
const monthSchlafliSymbol = document.querySelector("#monthSchlafliSymbol");
let monthWeekCount = 4;
let currentMonthWeek = 0;

function updateMonthGraph() {
  monthNodeLayer.querySelectorAll(".month-week-node").forEach((node, index) => {
    const active = index === currentMonthWeek;
    node.classList.toggle("is-active", active);
    node.setAttribute("aria-pressed", String(active));
  });
  monthEdgeLayer.querySelectorAll(".month-spoke").forEach((edge, index) => {
    edge.classList.toggle("is-active", index === currentMonthWeek);
  });
  monthStepDescription.textContent = `Mes de ${monthWeekCount} semanas · Semana ${currentMonthWeek + 1} seleccionada.`;
  monthlyGraph.querySelector("#monthGraphTitle").textContent = `Grafo mensual con ${monthWeekCount} semanas`;
  monthlyGraph.querySelector("#monthGraphDescription").textContent =
    `Un nodo central para el mes y ${monthWeekCount} nodos semanales conectados en ciclo.`;
}

function renderMonthGraph() {
  monthEdgeLayer.replaceChildren();
  monthNodeLayer.replaceChildren();
  const center = { x: 260, y: 175 };
  const radius = 122;
  const points = Array.from({ length: monthWeekCount }, (_, index) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / monthWeekCount;
    return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
  });

  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    monthEdgeLayer.append(createSvgElement("line", {
      x1: point.x,
      y1: point.y,
      x2: next.x,
      y2: next.y,
      class: "month-cycle-edge",
    }));
    monthEdgeLayer.append(createSvgElement("line", {
      x1: center.x,
      y1: center.y,
      x2: point.x,
      y2: point.y,
      class: "month-spoke",
      "data-week-index": index,
    }));
  });

  const monthHub = createSvgElement("g", {
    class: "month-hub",
    transform: `translate(${center.x} ${center.y})`,
    "aria-hidden": "true",
  });
  monthHub.append(createSvgElement("circle", { r: "43" }));
  const monthLabel = createSvgElement("text", { x: "0", y: "5" });
  monthLabel.textContent = "MES";
  monthHub.append(monthLabel);
  monthNodeLayer.append(monthHub);

  points.forEach((point, index) => {
    const group = createSvgElement("g", {
      class: "month-week-node",
      transform: `translate(${point.x} ${point.y})`,
      tabindex: "0",
      role: "button",
      "aria-pressed": String(index === currentMonthWeek),
      "aria-label": `Semana ${index + 1} de ${monthWeekCount}`,
      "data-week-index": index,
    });
    group.append(createSvgElement("circle", { r: "29" }));
    const label = createSvgElement("text", { x: "0", y: "5" });
    label.textContent = String(index + 1);
    group.append(label);
    group.addEventListener("click", () => {
      currentMonthWeek = index;
      updateMonthGraph();
    });
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        currentMonthWeek = index;
        updateMonthGraph();
      }
    });
    monthNodeLayer.append(group);
  });
  updateMonthGraph();
}

monthWeekButtons.forEach((button) => {
  button.addEventListener("click", () => {
    monthWeekCount = Number(button.dataset.weekCount);
    currentMonthWeek = Math.min(currentMonthWeek, monthWeekCount - 1);
    pInput.value = String(monthWeekCount);
    renderSchlafli();
    monthWeekButtons.forEach((option) => {
      const active = Number(option.dataset.weekCount) === monthWeekCount;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-pressed", String(active));
    });
    renderMonthGraph();
  });
});
document.querySelector("#monthPreviousButton").addEventListener("click", () => {
  currentMonthWeek = (currentMonthWeek - 1 + monthWeekCount) % monthWeekCount;
  updateMonthGraph();
});
document.querySelector("#monthNextButton").addEventListener("click", () => {
  currentMonthWeek = (currentMonthWeek + 1) % monthWeekCount;
  updateMonthGraph();
});

const cubeMonths = [
  { name: "Enero", label: "A", dimension: "A" },
  { name: "Febrero", label: "A−", dimension: "A" },
  { name: "Marzo", label: "B", dimension: "B" },
  { name: "Abril", label: "B−", dimension: "B" },
  { name: "Mayo", label: "C", dimension: "C" },
  { name: "Junio", label: "C−", dimension: "C" },
  { name: "Julio", label: "D", dimension: "D" },
  { name: "Agosto", label: "D−", dimension: "D" },
  { name: "Septiembre", label: "E", dimension: "E" },
  { name: "Octubre", label: "E−", dimension: "E" },
  { name: "Noviembre", label: "F", dimension: "F" },
  { name: "Diciembre", label: "F−", dimension: "F" },
];
const cubeLayer = document.querySelector("#cubeLayer");
const annualDimensionLayer = document.querySelector("#annualDimensionLayer");
const annualCuboctahedron = document.querySelector("#annualCuboctahedron");
const cubeMonth = document.querySelector("#cubeMonth");
const cubeLabel = document.querySelector("#cubeLabel");
const cubeRotateButton = document.querySelector("#cubeRotateButton");
const cubeResetButton = document.querySelector("#cubeResetButton");
const annualView2dButton = document.querySelector("#annualView2d");
const annualView3dButton = document.querySelector("#annualView3d");
const cubeInteractionHint = document.querySelector("#cubeInteractionHint");
const annualNodeCount = document.querySelector("#annualNodeCount");
const annualEdgeCount = document.querySelector("#annualEdgeCount");
const annualDegreeCount = document.querySelector("#annualDegreeCount");
const annualDegreeLabel = document.querySelector("#annualDegreeLabel");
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

const initialCubeRotation = { x: -0.35, y: -0.48, z: 0.08 };
let cubeRotation = { ...initialCubeRotation };
let cubeFrame = null;
let previousFrameTime = 0;
let selectedCubeMonth = null;
let cubeViewMode = "3d";
let cubeDrag = null;
let suppressNextCubeClick = false;

function projectCubeVertex(point, index) {
  if (cubeViewMode === "2d") {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / cubeMonths.length;
    return {
      x: 260 + Math.cos(angle) * 112,
      y: 180 + Math.sin(angle) * 112,
      depth: 0,
    };
  }

  const [x, y, z] = point;
  const rotatedY = y * Math.cos(cubeRotation.x) - z * Math.sin(cubeRotation.x);
  const rotatedZ1 = y * Math.sin(cubeRotation.x) + z * Math.cos(cubeRotation.x);
  const rotatedX2 = x * Math.cos(cubeRotation.y) + rotatedZ1 * Math.sin(cubeRotation.y);
  const rotatedZ2 = -x * Math.sin(cubeRotation.y) + rotatedZ1 * Math.cos(cubeRotation.y);
  const rotatedX = rotatedX2 * Math.cos(cubeRotation.z) - rotatedY * Math.sin(cubeRotation.z);
  const rotatedY2 = rotatedX2 * Math.sin(cubeRotation.z) + rotatedY * Math.cos(cubeRotation.z);
  const perspective = 4 / (4 - rotatedZ2 * 0.22);
  return {
    x: 260 + rotatedX * 112 * perspective,
    y: 180 - rotatedY2 * 112 * perspective,
    depth: rotatedZ2,
  };
}

function selectCubeMonth(index) {
  selectedCubeMonth = index;
  const month = cubeMonths[index];
  cubeMonth.textContent = month.name;
  cubeLabel.textContent = `Agrupación H6 propuesta: ${month.dimension} (${month.label}). Es una correspondencia visual, no una relación empírica.`;
  renderCuboctahedron();
}

function renderCuboctahedron() {
  annualCuboctahedron.classList.toggle("is-rotatable", cubeViewMode === "3d");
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
      "aria-label": `${month.name}, estado anual ${month.label}, dimensión ${month.dimension}`,
      "data-month-index": index,
    });
    group.append(createSvgElement("circle", { r: cubeViewMode === "2d" ? "17" : "16" }));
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

  const dimensionLayer = createSvgElement("g", { "aria-hidden": "true" });
  if (cubeViewMode === "2d") {
    const dimensionPositions = new Map(
      h6Dimensions.map((dimension, index) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * index) / h6Dimensions.length;
        return [dimension.id, {
          x: 260 + Math.cos(angle) * 186,
          y: 180 + Math.sin(angle) * 145,
          ...dimension,
        }];
      }),
    );
    const dimensionLinks = createSvgElement("g", { "aria-hidden": "true" });
    const dimensionNodes = createSvgElement("g");
    cubeMonths.forEach((month, index) => {
      const dimension = dimensionPositions.get(month.dimension);
      dimensionLinks.append(createSvgElement("line", {
        x1: projected[index].x,
        y1: projected[index].y,
        x2: dimension.x,
        y2: dimension.y,
        class: `cube-dimension-link${selectedCubeMonth === index ? " is-highlighted" : ""}`,
      }));
    });
    h6Dimensions.forEach((dimension) => {
      const point = dimensionPositions.get(dimension.id);
      const group = createSvgElement("g", {
        class: "annual-dimension-node",
        transform: `translate(${point.x} ${point.y})`,
        tabindex: "0",
        role: "button",
        "aria-label": `Dimensión ${dimension.id}: ${dimension.name}`,
      });
      group.append(createSvgElement("circle", {
        r: "19",
        style: `--node-color: ${dimension.color}`,
      }));
      const label = createSvgElement("text", { x: "0", y: "1" });
      label.textContent = dimension.id;
      group.append(label);
      group.addEventListener("click", () => {
        const firstMonth = cubeMonths.findIndex((month) => month.dimension === dimension.id);
        selectCubeMonth(firstMonth);
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const firstMonth = cubeMonths.findIndex((month) => month.dimension === dimension.id);
          selectCubeMonth(firstMonth);
        }
      });
      dimensionNodes.append(group);
    });
    dimensionLayer.append(dimensionLinks, dimensionNodes);
  }

  cubeLayer.replaceChildren(edgeLayer, nodeLayer);
  annualDimensionLayer.replaceChildren(dimensionLayer);
}

function animateCuboctahedron(timestamp) {
  if (previousFrameTime) {
    const elapsed = timestamp - previousFrameTime;
    cubeRotation.y += elapsed * 0.0002;
    cubeRotation.x += elapsed * 0.00007;
    cubeRotation.z += elapsed * 0.00004;
  }
  previousFrameTime = timestamp;
  renderCuboctahedron();
  cubeFrame = window.requestAnimationFrame(animateCuboctahedron);
}

function stopCubeAnimation() {
  if (cubeFrame !== null) {
    window.cancelAnimationFrame(cubeFrame);
    cubeFrame = null;
    previousFrameTime = 0;
  }
  cubeRotateButton.textContent = "Auto-rotar";
  cubeRotateButton.setAttribute("aria-pressed", "false");
}

function setCubeView(mode) {
  cubeViewMode = mode;
  annualCuboctahedron.classList.toggle("is-rotatable", mode === "3d");
  annualNodeCount.textContent = mode === "2d" ? "18" : "12";
  annualEdgeCount.textContent = mode === "2d" ? "36" : "24";
  annualDegreeCount.textContent = mode === "2d" ? "5/2" : "4";
  annualDegreeLabel.textContent = mode === "2d" ? "vecinos mes/H6" : "vecinos por mes";
  if (mode === "2d") {
    stopCubeAnimation();
    annualCuboctahedron.setAttribute("aria-label", "Vista 2D combinada del grafo anual. Selecciona meses o dimensiones H6 para explorar la correspondencia propuesta.");
    cubeInteractionHint.textContent = "Vista combinada 2D: cada mes se agrupa bajo una dimensión H6 propuesta; selecciona nodos para explorarla.";
  } else {
    annualCuboctahedron.setAttribute("aria-label", "Modelo anual interactivo 3D. Arrastra para girar; Shift + arrastre para inclinar; usa flechas y Q o E con el foco.");
    cubeInteractionHint.textContent = "Arrastra para girar · Shift + arrastre para inclinar · Q/E para rotar · selecciona un mes.";
  }
  annualView2dButton.setAttribute("aria-pressed", String(mode === "2d"));
  annualView3dButton.setAttribute("aria-pressed", String(mode === "3d"));
  renderCuboctahedron();
}

annualView2dButton.addEventListener("click", () => setCubeView("2d"));
annualView3dButton.addEventListener("click", () => setCubeView("3d"));
cubeRotateButton.addEventListener("click", () => {
  if (cubeViewMode !== "3d") {
    setCubeView("3d");
  }
  if (motionPreference.matches) {
    cubeRotation.y += Math.PI / 6;
    renderCuboctahedron();
    return;
  }
  if (cubeFrame !== null) {
    stopCubeAnimation();
    return;
  }
  cubeRotateButton.textContent = "Pausar giro";
  cubeRotateButton.setAttribute("aria-pressed", "true");
  cubeFrame = window.requestAnimationFrame(animateCuboctahedron);
});

cubeResetButton.addEventListener("click", () => {
  stopCubeAnimation();
  cubeRotation = { ...initialCubeRotation };
  selectedCubeMonth = null;
  cubeMonth.textContent = "Selecciona un vértice";
  cubeLabel.textContent = "La asignación organiza los doce meses; sus correspondencias H6 son propuestas y no relaciones empíricas.";
  renderCuboctahedron();
});

annualCuboctahedron.addEventListener("pointerdown", (event) => {
  if (cubeViewMode !== "3d" || event.button !== 0) {
    return;
  }
  stopCubeAnimation();
  cubeDrag = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    moved: false,
    roll: event.shiftKey,
  };
  annualCuboctahedron.setPointerCapture(event.pointerId);
});

annualCuboctahedron.addEventListener("pointermove", (event) => {
  if (cubeDrag === null || event.pointerId !== cubeDrag.pointerId) {
    return;
  }
  const deltaX = event.clientX - cubeDrag.x;
  const deltaY = event.clientY - cubeDrag.y;
  if (Math.abs(deltaX) + Math.abs(deltaY) > 2) {
    cubeDrag.moved = true;
  }
  if (cubeDrag.roll || event.shiftKey) {
    cubeRotation.z += deltaX * 0.01;
  } else {
    cubeRotation.y += deltaX * 0.01;
    cubeRotation.x += deltaY * 0.01;
  }
  cubeDrag.x = event.clientX;
  cubeDrag.y = event.clientY;
  renderCuboctahedron();
});

annualCuboctahedron.addEventListener("pointerup", (event) => {
  if (cubeDrag === null || event.pointerId !== cubeDrag.pointerId) {
    return;
  }
  if (annualCuboctahedron.hasPointerCapture(event.pointerId)) {
    annualCuboctahedron.releasePointerCapture(event.pointerId);
  }
  if (cubeDrag.moved) {
    suppressNextCubeClick = true;
    window.setTimeout(() => {
      suppressNextCubeClick = false;
    }, 50);
  }
  cubeDrag = null;
});

annualCuboctahedron.addEventListener("pointercancel", () => {
  cubeDrag = null;
});

annualCuboctahedron.addEventListener("click", (event) => {
  if (suppressNextCubeClick) {
    event.preventDefault();
    event.stopPropagation();
    suppressNextCubeClick = false;
  }
}, true);

annualCuboctahedron.addEventListener("keydown", (event) => {
  const rotationStep = 0.12;
  if (event.key === "ArrowLeft") {
    cubeRotation.y -= rotationStep;
  } else if (event.key === "ArrowRight") {
    cubeRotation.y += rotationStep;
  } else if (event.key === "ArrowUp") {
    cubeRotation.x -= rotationStep;
  } else if (event.key === "ArrowDown") {
    cubeRotation.x += rotationStep;
  } else if (event.key.toLowerCase() === "q") {
    cubeRotation.z -= rotationStep;
  } else if (event.key.toLowerCase() === "e") {
    cubeRotation.z += rotationStep;
  } else {
    return;
  }
  event.preventDefault();
  if (cubeViewMode === "2d") {
    setCubeView("3d");
  } else {
    renderCuboctahedron();
  }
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
    monthSchlafliSymbol.textContent = "{p, q}";
    schlafliDiagram.replaceChildren();
    return;
  }

  const index = (p - 2) * (q - 2);
  const geometry = index < 4 ? "esférica" : index === 4 ? "euclidiana" : "hiperbólica";
  schlafliSymbol.textContent = `{${p}, ${q}}`;
  monthSchlafliSymbol.textContent = `{${p}, ${q}}`;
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
renderWeeklyGraph();
renderMonthGraph();
renderCuboctahedron();
updateRatio();
renderSchlafli();
