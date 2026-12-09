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

const baselineHypotheses = [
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
let hypotheses = baselineHypotheses.map((edge) => ({ ...edge }));
let nextScenarioId = 13;
let scenarioModified = false;

const graph = document.querySelector("#systemGraph");
const svgNamespace = "http://www.w3.org/2000/svg";
const nodeById = new Map(constructs.map((node) => [node.id, node]));
const activeNodeLabel = document.querySelector("#nodeName");
const activeNodeCode = document.querySelector("#nodeCode");
const activeNodeDescription = document.querySelector("#nodeDescription");
const activeNodeConnections = document.querySelector("#nodeConnections");
const graphFinding = document.querySelector("#graphFinding");
const hypothesisStatus = document.querySelector("#hypothesisStatus");
const defaultConstructPositions = new Map(constructs.map(({ id, x, y }) => [id, { x, y }]));
let selectedNodeId = null;
let graphDrag = null;
let suppressGraphClick = false;

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

function getGraphEdgeGeometry(hypothesis) {
  const source = nodeById.get(hypothesis.source);
  const target = nodeById.get(hypothesis.target);
  if (source.id === target.id) {
    return {
      path: `M ${source.x - 14} ${source.y - 20} C ${source.x - 56} ${source.y - 82}, ${source.x + 56} ${source.y - 82}, ${source.x + 14} ${source.y - 20}`,
      labelX: source.x,
      labelY: source.y - 58,
    };
  }
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const distance = Math.hypot(dx, dy) || 1;
  const unitX = dx / distance;
  const unitY = dy / distance;
  const startX = source.x + unitX * 28;
  const startY = source.y + unitY * 28;
  const endX = target.x - unitX * 32;
  const endY = target.y - unitY * 32;
  return {
    path: `M ${startX} ${startY} L ${endX} ${endY}`,
    labelX: (startX + endX) / 2,
    labelY: (startY + endY) / 2 - 5,
  };
}

function renderGraph() {
  const graphTitle = graph.querySelector("#graphTitle");
  const graphDescription = graph.querySelector("#graphDescription");
  graph.replaceChildren(graphTitle, graphDescription);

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
    const geometry = getGraphEdgeGeometry(hypothesis);
    const path = createSvgElement("path", {
      d: geometry.path,
      class: `edge ${hypothesis.sign < 0 ? "negative" : "positive"}`,
      "data-source": hypothesis.source,
      "data-target": hypothesis.target,
      "data-hypothesis-id": hypothesis.id,
      "marker-end": `url(#${hypothesis.sign < 0 ? "graphArrowNegative" : "graphArrow"})`,
    });
    const label = createSvgElement("text", {
      x: geometry.labelX,
      y: geometry.labelY,
      class: "edge-label",
      "text-anchor": "middle",
      "data-hypothesis-id": hypothesis.id,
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
      "aria-label": `${node.id}: ${node.name}. Arrastra para mover o usa las flechas.`,
      "data-node": node.id,
    });
    const circle = createSvgElement("circle", { r: "25" });
    const label = createSvgElement("text", { y: "4" });
    label.textContent = node.id;
    group.append(circle, label);
    group.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const point = graph.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const location = point.matrixTransform(graph.getScreenCTM().inverse());
      graphDrag = {
        node,
        pointerId: event.pointerId,
        startX: location.x,
        startY: location.y,
        moved: false,
      };
      group.setPointerCapture(event.pointerId);
    });
    group.addEventListener("pointermove", (event) => {
      if (!graphDrag || graphDrag.pointerId !== event.pointerId) return;
      const point = graph.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const location = point.matrixTransform(graph.getScreenCTM().inverse());
      if (Math.hypot(location.x - graphDrag.startX, location.y - graphDrag.startY) > 4) {
        graphDrag.moved = true;
      }
      if (!graphDrag.moved) return;
      node.x = Math.max(30, Math.min(870, location.x));
      node.y = Math.max(30, Math.min(440, location.y));
      group.setAttribute("transform", `translate(${node.x} ${node.y})`);
      updateGraphEdges();
    });
    group.addEventListener("pointerup", (event) => {
      if (!graphDrag || graphDrag.pointerId !== event.pointerId) return;
      suppressGraphClick = graphDrag.moved;
      graphDrag = null;
      if (suppressGraphClick) {
        window.setTimeout(() => { suppressGraphClick = false; }, 0);
      }
    });
    group.addEventListener("pointercancel", () => { graphDrag = null; });
    group.addEventListener("click", () => {
      if (suppressGraphClick) {
        suppressGraphClick = false;
        return;
      }
      selectNode(node.id);
    });
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectNode(node.id);
      } else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        const offset = event.shiftKey ? 20 : 10;
        node.x += event.key === "ArrowLeft" ? -offset : event.key === "ArrowRight" ? offset : 0;
        node.y += event.key === "ArrowUp" ? -offset : event.key === "ArrowDown" ? offset : 0;
        node.x = Math.max(30, Math.min(870, node.x));
        node.y = Math.max(30, Math.min(440, node.y));
        group.setAttribute("transform", `translate(${node.x} ${node.y})`);
        updateGraphEdges();
      }
    });
    nodeLayer.append(group);
  }
  graph.append(nodeLayer);
  if (selectedNodeId) selectNode(selectedNodeId);
}

function updateGraphEdges() {
  for (const hypothesis of hypotheses) {
    const geometry = getGraphEdgeGeometry(hypothesis);
    const path = [...graph.querySelectorAll(".edge")]
      .find((element) => element.dataset.hypothesisId === hypothesis.id);
    const label = [...graph.querySelectorAll(".edge-label")]
      .find((element) => element.dataset.hypothesisId === hypothesis.id);
    if (!path || !label) continue;
    path.setAttribute("d", geometry.path);
    label.setAttribute("x", String(geometry.labelX));
    label.setAttribute("y", String(geometry.labelY));
  }
}

function selectNode(nodeId) {
  const node = nodeById.get(nodeId);
  selectedNodeId = nodeId;
  const related = hypotheses.filter((edge) => edge.source === nodeId || edge.target === nodeId);
  const relatedIds = new Set(related.map((edge) => edge.id));

  activeNodeCode.textContent = `NODO / ${node.id}`;
  activeNodeLabel.textContent = node.name;
  activeNodeDescription.textContent = node.description;
  activeNodeConnections.textContent = `${related.length} relaciones`;

  graph.querySelectorAll(".graph-node").forEach((element) => {
    const isActive = element.getAttribute("data-node") === nodeId;
    const isConnected = related.some((edge) => edge.source === element.getAttribute("data-node") || edge.target === element.getAttribute("data-node"));
    element.classList.toggle("is-active", isActive);
    element.classList.toggle("is-muted", !isActive && !isConnected);
  });
  graph.querySelectorAll(".edge").forEach((element) => {
    const isRelated = relatedIds.has(element.dataset.hypothesisId);
    element.classList.toggle("is-highlighted", isRelated);
    element.classList.toggle("is-muted", !isRelated);
  });
}

const matrixTable = document.querySelector("#matrixTable");
const matrixExplainer = document.querySelector("#matrixExplainer");
const matrixShapeCheck = document.querySelector("#matrixShapeCheck");
const matrixEdgeCheck = document.querySelector("#matrixEdgeCheck");
const matrixLoopCheck = document.querySelector("#matrixLoopCheck");
const matrixReciprocalCheck = document.querySelector("#matrixReciprocalCheck");
const hypothesisForm = document.querySelector("#hypothesisForm");
const hypothesisSource = document.querySelector("#hypothesisSource");
const hypothesisTarget = document.querySelector("#hypothesisTarget");
const hypothesisSign = document.querySelector("#hypothesisSign");
let matrixMode = "adjacency";

function updateMatrixChecks() {
  const loopCount = hypotheses.filter((edge) => edge.source === edge.target).length;
  const reciprocalCount = hypotheses.filter((edge) =>
    hypotheses.some((other) => other.source === edge.target && other.target === edge.source)) / 2;
  const positiveCount = hypotheses.filter((edge) => edge.sign > 0).length;
  const negativeCount = hypotheses.length - positiveCount;

  matrixShapeCheck.textContent = `Forma: ${constructs.length} × ${constructs.length} · mismo conjunto de nodos`;
  matrixEdgeCheck.textContent = `Relaciones: ${hypotheses.length} (${positiveCount} + / ${negativeCount} −)`;
  matrixLoopCheck.textContent = loopCount === 0
    ? "Diagonal: sin autoenlaces"
    : `Diagonal: ${loopCount} autoenlace${loopCount === 1 ? "" : "s"}`;
  matrixReciprocalCheck.textContent = `Reciprocidad: ${reciprocalCount} par${reciprocalCount === 1 ? "" : "es"}`;
  graphFinding.textContent = `${scenarioModified ? "Escenario local" : "Base de tesis"} · ${constructs.length} nodos · ${hypotheses.length} hipótesis · ${negativeCount} signo${negativeCount === 1 ? "" : "s"} negativo${negativeCount === 1 ? "" : "s"}`;
}

function renderMatrix() {
  const relationships = new Map(hypotheses.map((edge) => [`${edge.source}:${edge.target}`, edge.sign]));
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
      const sign = relationships.get(key) ?? 0;
      const value = matrixMode === "adjacency" ? Number(sign !== 0) : sign;
      const cell = document.createElement("td");
      const editor = document.createElement("button");
      editor.type = "button";
      editor.className = "matrix-cell-editor";
      editor.textContent = matrixMode === "adjacency" ? String(value) : value > 0 ? "+1" : String(value);
      editor.setAttribute("aria-label", `${source.id} hacia ${target.id}: ${value}. Activar para editar`);
      editor.addEventListener("click", () => {
        const nextSign = matrixMode === "adjacency"
          ? sign === 0 ? 1 : 0
          : sign === 0 ? 1 : sign > 0 ? -1 : 0;
        setScenarioRelationship(source.id, target.id, nextSign);
      });
      cell.classList.toggle("is-empty", value === 0);
      cell.classList.toggle("is-positive", value > 0);
      cell.classList.toggle("is-negative", value < 0);
      cell.append(editor);
      row.append(cell);
    }
    tableBody.append(row);
  }

  matrixTable.replaceChildren(tableHead, tableBody);
  matrixExplainer.textContent = matrixMode === "adjacency"
    ? "A[i,j] = 1 indica una relación desde i hacia j. Pulsa una celda para alternar 0/1 y actualizar la red."
    : "S[i,j] expresa el signo de i → j. Pulsa una celda para recorrer 0 → +1 → −1 → 0.";
  updateMatrixChecks();
}

function setScenarioRelationship(source, target, sign) {
  const existingIndex = hypotheses.findIndex((edge) => edge.source === source && edge.target === target);
  if (existingIndex >= 0 && sign === 0) {
    hypotheses.splice(existingIndex, 1);
  } else if (existingIndex >= 0) {
    hypotheses[existingIndex].sign = sign;
  } else if (sign !== 0) {
    hypotheses.push({ id: `E${nextScenarioId}`, source, target, sign });
    nextScenarioId += 1;
  }
  scenarioModified = true;
  renderGraph();
  renderMatrix();
  selectNode(source);
  hypothesisStatus.textContent = `Escenario actualizado: ${source} → ${target} ${sign > 0 ? "(+1)" : sign < 0 ? "(−1)" : "eliminada"}.`;
}

function populateHypothesisSelect(select) {
  for (const node of constructs) {
    const option = document.createElement("option");
    option.value = node.id;
    option.textContent = `${node.id} · ${node.name}`;
    select.append(option);
  }
}

populateHypothesisSelect(hypothesisSource);
populateHypothesisSelect(hypothesisTarget);
hypothesisTarget.value = "AT";

hypothesisForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const source = hypothesisSource.value;
  const target = hypothesisTarget.value;
  if (source === target) {
    hypothesisStatus.textContent = "Elige nodos distintos: el modelo no admite autoenlaces en este ensayo.";
    hypothesisTarget.focus();
    return;
  }
  if (hypotheses.some((edge) => edge.source === source && edge.target === target)) {
    hypothesisStatus.textContent = `Ya existe ${source} → ${target}. Edita su celda en la matriz para cambiar el signo o retirarla.`;
    return;
  }
  setScenarioRelationship(source, target, Number(hypothesisSign.value));
});

document.querySelector("#graphResetButton").addEventListener("click", () => {
  hypotheses = baselineHypotheses.map((edge) => ({ ...edge }));
  nextScenarioId = 13;
  scenarioModified = false;
  for (const node of constructs) {
    const position = defaultConstructPositions.get(node.id);
    node.x = position.x;
    node.y = position.y;
  }
  renderGraph();
  renderMatrix();
  hypothesisStatus.textContent = "Red restaurada: 10 constructos y 12 hipótesis originales.";
});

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

const csvTemplates = {
  events: [
    "event_id", "timestamp", "period", "dimension", "event_type", "source",
    "actor_scope", "objective_id", "metric", "value", "unit", "case_id",
    "state_from", "state_to", "evidence_ref", "notes",
  ],
  objectives: [
    "objective_id", "dimension", "objective", "acceptance_criteria", "metric",
    "baseline", "target", "unit", "direction", "period", "start_date",
    "due_date", "status", "evidence_ref",
  ],
};

function downloadCsvTemplate(filename, headers) {
  const blob = new Blob([`${headers.join(",")}\r\n`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

document.querySelector("#downloadEventsCsv").addEventListener("click", () => {
  downloadCsvTemplate("meta-eventos.csv", csvTemplates.events);
});
document.querySelector("#downloadObjectivesCsv").addEventListener("click", () => {
  downloadCsvTemplate("meta-objetivos.csv", csvTemplates.objectives);
});

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let insideQuotes = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (insideQuotes) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field === "") {
      insideQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
      if (character === "\r" && source[index + 1] === "\n") index += 1;
    } else if (character === '"') {
      throw new Error("Hay una comilla sin escapar en el CSV.");
    } else {
      field += character;
    }
  }
  if (insideQuotes) throw new Error("Hay un campo de texto que abre comillas y no las cierra.");
  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  if (rows.length === 0) throw new Error("El archivo está vacío.");

  const headers = rows.shift().map((header) => header.trim().toLowerCase());
  if (headers.some((header) => header === "") || new Set(headers).size !== headers.length) {
    throw new Error("Los encabezados deben ser únicos y no pueden estar vacíos.");
  }
  const records = rows.map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new Error(`La fila ${index + 2} tiene ${cells.length} campos; se esperaban ${headers.length}.`);
    }
    return Object.fromEntries(headers.map((header, column) => [header, cells[column].trim()]));
  });
  return { headers, records };
}

const eventRequiredHeaders = ["event_id", "timestamp", "period", "dimension", "event_type", "source", "actor_scope"];
const objectiveRequiredHeaders = ["objective_id", "dimension", "objective", "acceptance_criteria", "status"];
const allowedDimensions = new Set(["A", "B", "C", "D", "E", "F", "T"]);

function validateCsvRecords(kind, headers, records) {
  const required = kind === "events" ? eventRequiredHeaders : objectiveRequiredHeaders;
  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length > 0) {
    return [`Faltan columnas requeridas: ${missing.join(", ")}.`];
  }

  const issues = [];
  const ids = new Set();
  records.forEach((record, index) => {
    const rowNumber = index + 2;
    const id = record[kind === "events" ? "event_id" : "objective_id"];
    if (!id) issues.push(`Fila ${rowNumber}: falta el identificador.`);
    else if (ids.has(id)) issues.push(`Fila ${rowNumber}: identificador duplicado (${id}).`);
    ids.add(id);

    if (!allowedDimensions.has(record.dimension.toUpperCase())) {
      issues.push(`Fila ${rowNumber}: dimension debe ser A–F o T (transversal).`);
    }

    if (kind === "events") {
      if (!record.timestamp || !Number.isFinite(Date.parse(record.timestamp))) {
        issues.push(`Fila ${rowNumber}: timestamp no es una fecha reconocible.`);
      }
      if (!record.period || !record.event_type || !record.source || !record.actor_scope) {
        issues.push(`Fila ${rowNumber}: period, event_type, source y actor_scope son obligatorios.`);
      }
      if (record.value !== "" && (!Number.isFinite(Number(record.value)) || !record.metric || !record.unit)) {
        issues.push(`Fila ${rowNumber}: una medida numérica necesita metric y unit.`);
      }
      if ((record.state_from === "") !== (record.state_to === "")) {
        issues.push(`Fila ${rowNumber}: state_from y state_to deben venir juntos o quedar vacíos.`);
      }
    } else {
      if (!record.objective || !record.acceptance_criteria) {
        issues.push(`Fila ${rowNumber}: define un objetivo y su criterio de aceptación.`);
      }
      if (!["planned", "in_progress", "verified", "blocked"].includes(record.status)) {
        issues.push(`Fila ${rowNumber}: status debe ser planned, in_progress, verified o blocked.`);
      }
      if (record.status === "verified" && !record.evidence_ref) {
        issues.push(`Fila ${rowNumber}: un objetivo verified requiere evidence_ref.`);
      }
      const hasBaseline = record.baseline !== undefined && record.baseline !== "";
      const hasTarget = record.target !== undefined && record.target !== "";
      if (hasBaseline !== hasTarget) {
        issues.push(`Fila ${rowNumber}: baseline y target deben definirse juntos.`);
      } else if (hasBaseline && (!Number.isFinite(Number(record.baseline)) || !Number.isFinite(Number(record.target)) || !record.unit || !record.metric)) {
        issues.push(`Fila ${rowNumber}: baseline y target requieren números finitos, metric y unit.`);
      } else if (hasBaseline && !["higher_is_better", "lower_is_better", "qualitative"].includes(record.direction)) {
        issues.push(`Fila ${rowNumber}: define direction para interpretar la meta.`);
      }
    }
  });
  return issues;
}

function previewCsvFile(fileInput, kind, statusElement, headElement, bodyElement) {
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      const { headers, records } = parseCsv(await file.text());
      const issues = validateCsvRecords(kind, headers, records);
      const preferredColumns = kind === "events"
        ? ["event_id", "timestamp", "dimension", "event_type", "source", "objective_id"]
        : ["objective_id", "dimension", "objective", "status", "evidence_ref"];
      const columns = preferredColumns.filter((column) => headers.includes(column));
      headElement.replaceChildren();
      bodyElement.replaceChildren();
      const headerRow = document.createElement("tr");
      columns.forEach((column) => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = column;
        headerRow.append(cell);
      });
      headElement.append(headerRow);
      records.slice(0, 5).forEach((record) => {
        const row = document.createElement("tr");
        columns.forEach((column) => {
          const cell = document.createElement("td");
          cell.textContent = record[column] || "—";
          row.append(cell);
        });
        bodyElement.append(row);
      });
      statusElement.classList.toggle("is-error", issues.length > 0);
      statusElement.textContent = issues.length > 0
        ? `${file.name}: ${records.length} filas; ${issues.length} problema(s). ${issues.slice(0, 3).join(" ")}`
        : `${file.name}: ${records.length} fila(s) válida(s) para una primera revisión. Datos leídos solo en esta página; no se envían ni guardan.`;
    } catch (error) {
      statusElement.classList.add("is-error");
      statusElement.textContent = `No se pudo revisar ${file.name}: ${error.message}`;
      headElement.replaceChildren();
      bodyElement.replaceChildren();
    }
  });
}

previewCsvFile(
  document.querySelector("#eventsCsvFile"),
  "events",
  document.querySelector("#eventsCsvStatus"),
  document.querySelector("#eventsCsvHead"),
  document.querySelector("#eventsCsvPreview"),
);
previewCsvFile(
  document.querySelector("#objectivesCsvFile"),
  "objectives",
  document.querySelector("#objectivesCsvStatus"),
  document.querySelector("#objectivesCsvHead"),
  document.querySelector("#objectivesCsvPreview"),
);

const heroArt = document.querySelector("#heroArt");
const heroComponentStatus = document.querySelector("#heroComponentStatus");
const heroCoreSymbol = document.querySelector("#heroCoreSymbol");
const heroCoreLabel = document.querySelector("#heroCoreLabel");
const heroComponentNames = {
  V: { name: "Componentes", description: "Elementos o partes que forman el sistema." },
  E: { name: "Relaciones", description: "Vínculos dirigidos, flujos o dependencias." },
  X: { name: "Variables", description: "Magnitudes y observaciones asociadas." },
  S: { name: "Estados", description: "Configuraciones posibles a través del tiempo." },
  L: { name: "Niveles", description: "Escalas y holones que contienen otros sistemas." },
  B: { name: "Frontera", description: "Contexto, límites y entorno del análisis." },
};
let heroDrag = null;
let suppressedHeroNode = null;

function selectHeroComponent(code, button) {
  const component = heroComponentNames[code];
  heroCoreSymbol.textContent = code;
  heroCoreLabel.textContent = component.name.toUpperCase();
  heroComponentStatus.textContent = `${code} · ${component.name}: ${component.description}`;
  heroArt.querySelectorAll(".orbit-node").forEach((node) => {
    node.classList.toggle("is-selected", node === button);
    node.setAttribute("aria-pressed", String(node === button));
  });
  document.querySelectorAll(".concept-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.component === code);
  });
}

heroArt.querySelectorAll(".orbit-node").forEach((button) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const artBounds = heroArt.getBoundingClientRect();
    const nodeBounds = button.getBoundingClientRect();
    heroDrag = {
      button,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: nodeBounds.left - artBounds.left,
      top: nodeBounds.top - artBounds.top,
      moved: false,
    };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointermove", (event) => {
    if (!heroDrag || heroDrag.button !== button || heroDrag.pointerId !== event.pointerId) return;
    const dx = event.clientX - heroDrag.startX;
    const dy = event.clientY - heroDrag.startY;
    if (Math.hypot(dx, dy) > 4) heroDrag.moved = true;
    if (!heroDrag.moved) return;
    const artBounds = heroArt.getBoundingClientRect();
    const nodeBounds = button.getBoundingClientRect();
    const left = Math.max(0, Math.min(artBounds.width - nodeBounds.width, heroDrag.left + dx));
    const top = Math.max(0, Math.min(artBounds.height - nodeBounds.height, heroDrag.top + dy));
    button.style.left = `${(left / artBounds.width) * 100}%`;
    button.style.top = `${(top / artBounds.height) * 100}%`;
    button.style.right = "auto";
    button.style.bottom = "auto";
  });
  button.addEventListener("pointerup", (event) => {
    if (!heroDrag || heroDrag.button !== button || heroDrag.pointerId !== event.pointerId) return;
    if (heroDrag.moved) {
      suppressedHeroNode = button;
      window.setTimeout(() => { suppressedHeroNode = null; }, 0);
    }
    heroDrag = null;
  });
  button.addEventListener("pointercancel", () => { heroDrag = null; });
  button.addEventListener("click", () => {
    if (suppressedHeroNode === button) {
      suppressedHeroNode = null;
      return;
    }
    selectHeroComponent(button.dataset.heroComponent, button);
  });
});

document.querySelector("#heroResetButton").addEventListener("click", () => {
  heroArt.querySelectorAll(".orbit-node").forEach((button) => {
    ["left", "right", "top", "bottom"].forEach((property) => button.style.removeProperty(property));
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  });
  document.querySelectorAll(".concept-card").forEach((card) => card.classList.remove("is-selected"));
  heroCoreSymbol.textContent = "M";
  heroCoreLabel.textContent = "SISTEMA";
  heroComponentStatus.textContent = "Arrastra los componentes de la figura o actívalos para leer su función.";
});

const h6Dimensions = [
  { id: "A", name: "Arquitectura e infraestructura", color: "#ff6d1e" },
  { id: "B", name: "Procesos, desarrollo y calidad", color: "#a50070" },
  { id: "C", name: "Datos, información y funcionalidad", color: "#1238d4" },
  { id: "D", name: "Percepción, experiencia e interacción", color: "#079fc1" },
  { id: "E", name: "Identidad, necesidades y decisiones", color: "#a8cf00" },
  { id: "F", name: "Aprendizaje, adaptación y contexto", color: "#ffbd00" },
];
const weekDays = [
  { name: "Domingo", state: "100001", edge: ["F", "A"], color: "#079fc1" },
  { name: "Lunes", state: "110000", edge: ["A", "B"], color: "#03454a" },
  { name: "Martes", state: "011000", edge: ["B", "C"], color: "#a8cf00" },
  { name: "Miércoles", state: "001100", edge: ["C", "D"], color: "#ffc000" },
  { name: "Jueves", state: "000110", edge: ["D", "E"], color: "#ff6d1e" },
  { name: "Viernes", state: "000011", edge: ["E", "F"], color: "#a50070" },
  { name: "Sábado", state: "111111", edge: null, color: "#1238d4" },
];
const dimensionPositions = [
  { x: 455, y: 207 },
  { x: 455, y: 293 },
  { x: 380, y: 336 },
  { x: 305, y: 293 },
  { x: 305, y: 207 },
  { x: 380, y: 164 },
];
const constructWeights = [
  { source: "A", target: "B", weight: 2 },
  { source: "B", target: "C", weight: 6 },
  { source: "C", target: "D", weight: 4 },
  { source: "D", target: "E", weight: 8 },
  { source: "E", target: "F", weight: 10 },
  { source: "F", target: "A", weight: 12 },
];
const weekConnections = [
  [0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3],
  [3, 4], [4, 4], [4, 5], [5, 5], [5, 0], [6, 0], [6, 1],
];
const weekCycleEdges = document.querySelector("#weekCycleEdges");
const weekConstructEdges = document.querySelector("#weekConstructEdges");
const weekDimensionEdges = document.querySelector("#weekDimensionEdges");
const weekNodeLayer = document.querySelector("#weekNodeLayer");
const weekDimensionLayer = document.querySelector("#weekDimensionLayer");
const weekStepValue = document.querySelector("#weekStepValue");
const cycleDescription = document.querySelector("#cycleDescription");
const activeConstructState = document.querySelector("#activeConstructState");
const weekPlayButton = document.querySelector("#weekPlayButton");
const weekDayList = document.querySelector("#weekDayList");
const weekDimensionLegend = document.querySelector("#weekDimensionLegend");
const weekPlannerCount = document.querySelector("#weekPlannerCount");
const weekLayoutResetButton = document.querySelector("#weekLayoutResetButton");
const localClock = document.querySelector("#localClock");
const localDate = document.querySelector("#localDate");
const moonGlyph = document.querySelector("#moonGlyph");
const moonPhase = document.querySelector("#moonPhase");
const moonIllumination = document.querySelector("#moonIllumination");
const moonRecommendation = document.querySelector("#moonRecommendation");
const constructStateMatrix = document.querySelector("#constructStateMatrix");
const constructWeightMatrix = document.querySelector("#constructWeightMatrix");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentWeekIndex = new Date().getDay();
let weekPlaybackTimer = null;
const defaultWeekDayPositions = weekDays.map((_, index) => {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / weekDays.length;
  return { x: 380 + Math.cos(angle) * 190, y: 250 + Math.sin(angle) * 190 };
});
const weekDayPositions = defaultWeekDayPositions.map((point) => ({ ...point }));
const defaultDimensionPositions = dimensionPositions.map((point) => ({ ...point }));
const h6NodePositions = h6Dimensions.map((dimension, index) => ({
  ...dimension,
  ...dimensionPositions[index],
  hour: `${String(index * 12).padStart(2, "0")}:00`,
}));
let weekDrag = null;
let focusedDimensionIndex = null;
let suppressWeekClick = false;
if (motionPreference.matches) {
  weekPlayButton.textContent = "Avanzar un día";
}

function renderWeeklyGraph() {
  weekCycleEdges.replaceChildren();
  weekConstructEdges.replaceChildren();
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
      "data-source-index": index,
      "data-target-index": (index + 1) % weekDayPositions.length,
    }));
  });

  constructWeights.forEach((edge, index) => {
    const source = h6NodePositions.find(({ id }) => id === edge.source);
    const target = h6NodePositions.find(({ id }) => id === edge.target);
    weekConstructEdges.append(createSvgElement("line", {
      x1: source.x,
      y1: source.y,
      x2: target.x,
      y2: target.y,
      class: "week-construct-edge",
      style: `--edge-width: ${2 + edge.weight / 3}px`,
      "data-edge-index": index,
      "data-source": edge.source,
      "data-target": edge.target,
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

  constructStateMatrix.replaceChildren();
  weekDays.forEach(({ name, state }, index) => {
    const row = document.createElement("div");
    row.className = "construct-state-row";
    row.setAttribute("role", "row");
    row.dataset.dayIndex = String(index);
    const dayLabel = document.createElement("span");
    dayLabel.setAttribute("role", "rowheader");
    dayLabel.textContent = name.slice(0, 3);
    const bits = document.createElement("span");
    bits.setAttribute("role", "cell");
    bits.textContent = state.split("").join(" ");
    const activeIds = new Set(state.split("").flatMap((bit, bitIndex) => bit === "1" ? [h6Dimensions[bitIndex].id] : []));
    const weight = constructWeights.reduce(
      (total, edge) => total + (activeIds.has(edge.source) && activeIds.has(edge.target) ? edge.weight : 0),
      0,
    );
    const weightCell = document.createElement("span");
    weightCell.setAttribute("role", "cell");
    weightCell.textContent = `Σ${weight}`;
    row.append(dayLabel, bits, weightCell);
    constructStateMatrix.append(row);
  });
  const matrixHeader = document.createElement("tr");
  matrixHeader.append(document.createElement("th"));
  h6Dimensions.forEach(({ id }) => {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.textContent = id;
    matrixHeader.append(heading);
  });
  const matrixHead = document.createElement("thead");
  matrixHead.append(matrixHeader);
  const matrixBody = document.createElement("tbody");
  h6Dimensions.forEach(({ id: source }) => {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = source;
    row.append(heading);
    h6Dimensions.forEach(({ id: target }) => {
      const cell = document.createElement("td");
      const edge = constructWeights.find((item) =>
        (item.source === source && item.target === target) || (item.source === target && item.target === source));
      cell.textContent = edge ? String(edge.weight) : "·";
      if (edge) {
        cell.dataset.source = source;
        cell.dataset.target = target;
      }
      row.append(cell);
    });
    matrixBody.append(row);
  });
  constructWeightMatrix.replaceChildren(matrixHead, matrixBody);

  weekDays.forEach((day, index) => {
    const tagBelowNode = day.y >= 400;
    const group = createSvgElement("g", {
      class: "week-day-node",
      transform: `translate(${day.x} ${day.y})`,
      tabindex: "0",
      role: "button",
      "aria-pressed": String(index === currentWeekIndex),
      "aria-label": `${day.name}, estado binario ${day.state}${index === new Date().getDay() ? ", hoy" : ""}`,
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
    const stateLabel = createSvgElement("text", { x: "0", y: "4", class: "week-day-hours" });
    stateLabel.textContent = day.state;
    group.append(dayLabel, stateLabel);
    group.addEventListener("pointerdown", (event) => startWeekDrag(event, "day", index));
    group.addEventListener("click", () => {
      if (!suppressWeekClick) {
        selectWeekDay(index);
      }
    });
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
    time.textContent = day.state;
    dayButton.append(marker, name, time);
    dayButton.addEventListener("click", () => selectWeekDay(index));
    listItem.append(dayButton);
    weekDayList.append(listItem);
  });

  h6NodePositions.forEach((dimension, index) => {
    const group = createSvgElement("g", {
      class: "week-dimension-node",
      transform: `translate(${dimension.x} ${dimension.y})`,
      tabindex: "0",
      role: "button",
      "aria-pressed": String(index === focusedDimensionIndex),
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
    const hour = createSvgElement("text", { x: "0", y: "38", class: "week-construct-hour" });
    hour.textContent = dimension.hour;
    group.append(label, hour);
    group.addEventListener("pointerdown", (event) => startWeekDrag(event, "dimension", index));
    group.addEventListener("click", () => {
      if (!suppressWeekClick) {
        focusedDimensionIndex = index;
        updateWeeklyGraph();
      }
    });
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        focusedDimensionIndex = index;
        updateWeeklyGraph();
      }
    });
    weekDimensionLayer.append(group);

    const chip = document.createElement("span");
    chip.className = "dimension-chip";
    chip.style.setProperty("--node-color", dimension.color);
    chip.textContent = dimension.id;
    chip.title = dimension.name;
    weekDimensionLegend.append(chip);
  });

  updateWeeklyGeometry();
  weekPlannerCount.textContent = `${weekDays.length} días · ${h6Dimensions.length} nodos`;
  updateWeeklyGraph();
}

function updateWeeklyGeometry() {
  weekCycleEdges.querySelectorAll(".week-cycle-edge").forEach((edge) => {
    const source = weekDayPositions[Number(edge.dataset.sourceIndex)];
    const target = weekDayPositions[Number(edge.dataset.targetIndex)];
    edge.setAttribute("x1", String(source.x));
    edge.setAttribute("y1", String(source.y));
    edge.setAttribute("x2", String(target.x));
    edge.setAttribute("y2", String(target.y));
  });
  weekConstructEdges.querySelectorAll(".week-construct-edge").forEach((edge) => {
    const source = h6NodePositions.find(({ id }) => id === edge.dataset.source);
    const target = h6NodePositions.find(({ id }) => id === edge.dataset.target);
    edge.setAttribute("x1", String(source.x));
    edge.setAttribute("y1", String(source.y));
    edge.setAttribute("x2", String(target.x));
    edge.setAttribute("y2", String(target.y));
  });
  weekDimensionEdges.querySelectorAll(".week-dimension-edge").forEach((edge) => {
    const day = weekDayPositions[Number(edge.dataset.dayIndex)];
    const dimension = h6NodePositions[Number(edge.dataset.dimensionIndex)];
    edge.setAttribute("x1", String(day.x));
    edge.setAttribute("y1", String(day.y));
    edge.setAttribute("x2", String(dimension.x));
    edge.setAttribute("y2", String(dimension.y));
  });
  weekNodeLayer.querySelectorAll(".week-day-node").forEach((node, index) => {
    node.setAttribute("transform", `translate(${weekDayPositions[index].x} ${weekDayPositions[index].y})`);
  });
  weekDimensionLayer.querySelectorAll(".week-dimension-node").forEach((node, index) => {
    node.setAttribute("transform", `translate(${h6NodePositions[index].x} ${h6NodePositions[index].y})`);
  });
}

function startWeekDrag(event, type, index) {
  if (event.button !== 0) {
    return;
  }
  weekDrag = {
    pointerId: event.pointerId,
    element: event.currentTarget,
    type,
    index,
    moved: false,
  };
  event.currentTarget.setPointerCapture(event.pointerId);
}

weeklyGraph.addEventListener("pointermove", (event) => {
  if (weekDrag === null || event.pointerId !== weekDrag.pointerId) {
    return;
  }
  const bounds = weeklyGraph.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 760;
  const y = ((event.clientY - bounds.top) / bounds.height) * 500;
  const point = weekDrag.type === "day" ? weekDayPositions[weekDrag.index] : h6NodePositions[weekDrag.index];
  if (Math.abs(x - point.x) + Math.abs(y - point.y) > 2) {
    weekDrag.moved = true;
  }
  point.x = Math.min(720, Math.max(40, x));
  point.y = Math.min(450, Math.max(50, y));
  updateWeeklyGeometry();
});
weeklyGraph.addEventListener("pointerup", (event) => {
  if (weekDrag === null || event.pointerId !== weekDrag.pointerId) {
    return;
  }
  if (weekDrag.element.hasPointerCapture(event.pointerId)) {
    weekDrag.element.releasePointerCapture(event.pointerId);
  }
  if (weekDrag.moved) {
    suppressWeekClick = true;
    window.setTimeout(() => {
      suppressWeekClick = false;
    }, 50);
  }
  weekDrag = null;
});
weeklyGraph.addEventListener("pointercancel", () => {
  weekDrag = null;
});
weeklyGraph.addEventListener("click", (event) => {
  if (suppressWeekClick) {
    event.preventDefault();
    event.stopPropagation();
    suppressWeekClick = false;
  }
}, true);
weekLayoutResetButton.addEventListener("click", () => {
  weekDayPositions.forEach((point, index) => Object.assign(point, defaultWeekDayPositions[index]));
  h6NodePositions.forEach((point, index) => Object.assign(point, defaultDimensionPositions[index]));
  updateWeeklyGeometry();
});

function selectWeekDay(index) {
  stopWeekPlayback();
  currentWeekIndex = index;
  updateWeeklyGraph();
}

function updateWeeklyGraph() {
  const activeDay = weekDays[currentWeekIndex];
  const now = new Date();
  const currentHourConstruct = Math.floor((now.getDay() * 24 + now.getHours()) / 12) % h6Dimensions.length;
  const activeDimensions = new Set(
    activeDay.state.split("").flatMap((bit, index) => bit === "1" ? [index] : []),
  );
  const connectedDimensions = new Set(
    weekConnections.filter(([dayIndex]) => dayIndex === currentWeekIndex).map(([, dimensionIndex]) => dimensionIndex),
  );
  weekNodeLayer.querySelectorAll(".week-day-node").forEach((node, index) => {
    const active = index === currentWeekIndex;
    const today = index === new Date().getDay();
    node.classList.toggle("is-active", active);
    node.classList.toggle("is-today", today);
    node.setAttribute("aria-pressed", String(active));
    if (today) {
      node.setAttribute("aria-current", "date");
    } else {
      node.removeAttribute("aria-current");
    }
  });
  weekDayList.querySelectorAll(".week-planner-day").forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === currentWeekIndex));
    button.classList.toggle("is-today", index === new Date().getDay());
  });
  constructStateMatrix.querySelectorAll(".construct-state-row").forEach((row, index) => {
    row.classList.toggle("is-active", index === currentWeekIndex);
    row.classList.toggle("is-today", index === new Date().getDay());
  });
  weekDimensionEdges.querySelectorAll(".week-dimension-edge").forEach((edge) => {
    edge.classList.toggle("is-highlighted", Number(edge.dataset.dayIndex) === currentWeekIndex);
  });
  weekConstructEdges.querySelectorAll(".week-construct-edge").forEach((edge, index) => {
    const constructEdge = constructWeights[index];
    const active = activeDay.state === "111111"
      || (activeDimensions.has(h6Dimensions.findIndex(({ id }) => id === constructEdge.source))
        && activeDimensions.has(h6Dimensions.findIndex(({ id }) => id === constructEdge.target)));
    edge.classList.toggle("is-active", active);
    edge.classList.toggle("is-muted", !active);
  });
  weekDimensionLayer.querySelectorAll(".week-dimension-node").forEach((node, index) => {
    node.classList.toggle("is-linked", connectedDimensions.has(index) || activeDimensions.has(index));
    node.classList.toggle("is-current-hour", index === currentHourConstruct);
    const focused = index === focusedDimensionIndex;
    node.classList.toggle("is-focused", focused);
    node.setAttribute("aria-pressed", String(focused));
  });
  weekStepValue.textContent = `${String(currentWeekIndex + 1).padStart(2, "0")} / 07`;
  cycleDescription.textContent = `${activeDay.name} · ${activeDay.edge ? `arista ${activeDay.edge.join("–")}` : "todos los constructos activos"} · estado ${activeDay.state}.`;
  activeConstructState.textContent = activeDay.state;
  updateConstructCuboctahedron(activeDay);
}

function updateDateTimeAndMoon() {
  const now = new Date();
  const currentDay = now.getDay();
  const localTimeLabel = new Intl.DateTimeFormat("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);
  localClock.textContent = localTimeLabel;
  localClock.dateTime = now.toISOString();
  localDate.textContent = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  weekNodeLayer.querySelectorAll(".week-day-node").forEach((node, index) => {
    const isToday = index === currentDay;
    node.classList.toggle("is-today", isToday);
    if (isToday) {
      node.setAttribute("aria-current", "date");
    } else {
      node.removeAttribute("aria-current");
    }
  });
  weekDayList.querySelectorAll(".week-planner-day").forEach((button, index) => {
    button.classList.toggle("is-today", index === currentDay);
  });
  const currentHourConstruct = Math.floor((currentDay * 24 + now.getHours()) / 12) % h6Dimensions.length;
  weekDimensionLayer.querySelectorAll(".week-dimension-node").forEach((node, index) => {
    node.classList.toggle("is-current-hour", index === currentHourConstruct);
  });
  constructStateMatrix.querySelectorAll(".construct-state-row").forEach((row, index) => {
    row.classList.toggle("is-today", index === currentDay);
  });

  const julianDate = now.getTime() / 86400000 + 2440587.5;
  const lunarPeriod = 29.530588853;
  const lunarAge = ((julianDate - 2451550.1) % lunarPeriod + lunarPeriod) % lunarPeriod;
  const phaseFraction = lunarAge / lunarPeriod;
  const recommendationIndex = Math.floor((phaseFraction + 0.125) / 0.25) % 4;
  const recommendationActions = [
    "Enfoque estratégico: elige una prioridad y corta pendientes.",
    "Enfoque de ejecución: avanza bloques largos y resuelve bloqueos.",
    "Enfoque de cierre: revisa, publica y da visibilidad.",
    "Enfoque de limpieza: depura tareas, corrige y descansa.",
  ];
  let phaseIndex;
  if (phaseFraction < 0.03 || phaseFraction >= 0.97) {
    phaseIndex = 0;
  } else if (phaseFraction < 0.22) {
    phaseIndex = 1;
  } else if (phaseFraction < 0.28) {
    phaseIndex = 2;
  } else if (phaseFraction < 0.47) {
    phaseIndex = 3;
  } else if (phaseFraction < 0.53) {
    phaseIndex = 4;
  } else if (phaseFraction < 0.72) {
    phaseIndex = 5;
  } else if (phaseFraction < 0.78) {
    phaseIndex = 6;
  } else {
    phaseIndex = 7;
  }
  const phases = [
    { name: "Luna nueva", glyph: "●" },
    { name: "Luna creciente", glyph: "◔" },
    { name: "Cuarto creciente", glyph: "◐" },
    { name: "Gibosa creciente", glyph: "◕" },
    { name: "Luna llena", glyph: "○" },
    { name: "Gibosa menguante", glyph: "◕" },
    { name: "Cuarto menguante", glyph: "◑" },
    { name: "Luna menguante", glyph: "◔" },
  ];
  const phase = phases[phaseIndex];
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * phaseFraction)) / 2) * 100);
  moonGlyph.textContent = phase.glyph;
  moonPhase.textContent = phase.name;
  moonIllumination.textContent = `Iluminación aproximada: ${illumination}%`;
  moonRecommendation.textContent = recommendationActions[recommendationIndex];
}

window.setInterval(updateDateTimeAndMoon, 1000);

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

const monthActivationEdges = [
  [["F", "A"], ["A", "B"]],
  [["A", "B"]],
  [["A", "B"], ["B", "C"]],
  [["B", "C"]],
  [["B", "C"], ["C", "D"]],
  [["C", "D"]],
  [["C", "D"], ["D", "E"]],
  [["D", "E"]],
  [["D", "E"], ["E", "F"]],
  [["E", "F"]],
  [["E", "F"], ["F", "A"]],
  [["F", "A"]],
];
const monthVertexOrder = [0, 4, 2, 6, 10, 1, 7, 11, 3, 9, 5, 8];
const monthNames = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const cubeMonths = monthNames.map((name, index) => {
  const activeConstructs = new Set(monthActivationEdges[index].flat());
  const state = h6Dimensions.map(({ id }) => activeConstructs.has(id) ? "1" : "0").join("");
  const weight = monthActivationEdges[index].reduce((total, [source, target]) => {
    const edge = constructWeights.find((item) =>
      (item.source === source && item.target === target) || (item.source === target && item.target === source));
    if (!edge) {
      throw new Error(`No hay peso definido para la arista ${source}–${target}.`);
    }
    return total + edge.weight;
  }, 0);
  return {
    number: index + 1,
    name,
    vertexIndex: monthVertexOrder[index],
    activeConstructs: [...activeConstructs],
    activeEdges: monthActivationEdges[index],
    state,
    weight,
  };
});
const monthlyActivationMatrix = document.querySelector("#monthlyActivationMatrix");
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
if (new Set(monthVertexOrder).size !== 12 || monthVertexOrder.some((vertex, index) => {
  const nextVertex = monthVertexOrder[(index + 1) % monthVertexOrder.length];
  return !cubeEdges.some((edge) => edge.includes(vertex) && edge.includes(nextVertex));
})) {
  throw new Error("Los doce meses deben recorrer vértices únicos y vecinos del cuboctaedro.");
}

const constructCuboctahedron = document.querySelector("#constructCuboctahedron");
const constructCubeLayer = document.querySelector("#constructCubeLayer");
const constructCubeFocus = document.querySelector("#constructCubeFocus");
const constructCubeReset = document.querySelector("#constructCubeReset");
const constructVertexCoordinates = {
  A: [1, 1, 0],
  B: [1, 0, 1],
  C: [0, 1, 1],
  D: [-1, -1, 0],
  E: [-1, 0, -1],
  F: [0, -1, -1],
};
const constructVertexIndices = new Map(
  Object.entries(constructVertexCoordinates).map(([id, coordinates]) => [
    id,
    cubeVertices.findIndex((point) => point.every((coordinate, axis) => coordinate === coordinates[axis])),
  ]),
);
const softwareConstructs = new Set(["A", "B", "C"]);
const humanConstructs = new Set(["D", "E", "F"]);
const constructCubeInitialRotation = { x: -0.3, y: -0.5, z: 0 };
let constructCubeRotation = { ...constructCubeInitialRotation };
let selectedConstructId = null;
let constructCubeDrag = null;
let suppressConstructCubeClick = false;

function projectConstructVertex(point) {
  const [x, y, z] = point;
  const rotatedY = y * Math.cos(constructCubeRotation.x) - z * Math.sin(constructCubeRotation.x);
  const rotatedZ1 = y * Math.sin(constructCubeRotation.x) + z * Math.cos(constructCubeRotation.x);
  const rotatedX2 = x * Math.cos(constructCubeRotation.y) + rotatedZ1 * Math.sin(constructCubeRotation.y);
  const rotatedZ2 = -x * Math.sin(constructCubeRotation.y) + rotatedZ1 * Math.cos(constructCubeRotation.y);
  const rotatedX = rotatedX2 * Math.cos(constructCubeRotation.z) - rotatedY * Math.sin(constructCubeRotation.z);
  const rotatedY2 = rotatedX2 * Math.sin(constructCubeRotation.z) + rotatedY * Math.cos(constructCubeRotation.z);
  const perspective = 4 / (4 - rotatedZ2 * 0.22);
  return {
    x: 260 + rotatedX * 102 * perspective,
    y: 180 - rotatedY2 * 102 * perspective,
    depth: rotatedZ2,
  };
}

function updateConstructCuboctahedron(activeDay) {
  const activeConstructs = new Set(
    activeDay.state.split("").flatMap((bit, index) => bit === "1" ? [h6Dimensions[index].id] : []),
  );
  const projected = cubeVertices.map(projectConstructVertex);
  const edgeLayer = createSvgElement("g", { "aria-hidden": "true" });
  const orderedEdges = [...cubeEdges].sort((first, second) =>
    projected[first[0]].depth + projected[first[1]].depth
      - projected[second[0]].depth - projected[second[1]].depth);
  orderedEdges.forEach(([first, second]) => {
    edgeLayer.append(createSvgElement("line", {
      x1: projected[first].x,
      y1: projected[first].y,
      x2: projected[second].x,
      y2: projected[second].y,
      class: "construct-cube-shell-edge",
    }));
  });

  const constructEdges = createSvgElement("g", { "aria-hidden": "true" });
  constructWeights.forEach((edge, index) => {
    const first = projected[constructVertexIndices.get(edge.source)];
    const second = projected[constructVertexIndices.get(edge.target)];
    const active = activeDay.state === "111111"
      || (activeConstructs.has(edge.source) && activeConstructs.has(edge.target));
    constructEdges.append(createSvgElement("line", {
      x1: first.x,
      y1: first.y,
      x2: second.x,
      y2: second.y,
      class: `construct-cube-edge${active ? " is-active" : " is-muted"}${selectedConstructId && [edge.source, edge.target].includes(selectedConstructId) ? " is-focused" : ""}`,
      style: `--edge-width: ${2 + edge.weight / 3}px`,
      "data-edge-index": index,
    }));
  });

  const faceLayer = createSvgElement("g", { "aria-hidden": "true" });
  for (const [ids, className] of [
    [["A", "B", "C"], "software"],
    [["D", "E", "F"], "human"],
  ]) {
    const points = ids.map((id) => projected[constructVertexIndices.get(id)]);
    faceLayer.append(createSvgElement("polygon", {
      points: points.map(({ x, y }) => `${x},${y}`).join(" "),
      class: `construct-triangle ${className}`,
    }));
  }

  const nodeLayer = createSvgElement("g");
  cubeVertices
    .map((point, index) => ({ index, projection: projected[index] }))
    .sort((first, second) => first.projection.depth - second.projection.depth)
    .forEach(({ index, projection }) => {
      const construct = [...constructVertexIndices.entries()].find(([, vertexIndex]) => vertexIndex === index);
      if (!construct) {
        nodeLayer.append(createSvgElement("circle", {
          cx: projection.x,
          cy: projection.y,
          r: "4",
          class: "construct-cube-neutral-node",
        }));
        return;
      }
      const [id] = construct;
      const dimension = h6Dimensions.find(({ id: dimensionId }) => dimensionId === id);
      const active = activeConstructs.has(id);
      const group = createSvgElement("g", {
        class: `construct-cube-node ${softwareConstructs.has(id) ? "software" : "human"}${active ? " is-active" : ""}${selectedConstructId === id ? " is-focused" : ""}`,
        transform: `translate(${projection.x} ${projection.y})`,
        tabindex: "0",
        role: "button",
        "aria-label": `${id}, ${softwareConstructs.has(id) ? "software" : "aspecto humano"}: ${dimension.name}`,
      });
      group.append(createSvgElement("circle", { r: "14", style: `--node-color: ${dimension.color}` }));
      const label = createSvgElement("text", { x: "0", y: "1" });
      label.textContent = id;
      group.append(label);
      group.addEventListener("click", () => {
        selectedConstructId = id;
        updateConstructCuboctahedron(weekDays[currentWeekIndex]);
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectedConstructId = id;
          updateConstructCuboctahedron(weekDays[currentWeekIndex]);
        }
      });
      nodeLayer.append(group);
    });

  constructCubeLayer.replaceChildren(edgeLayer, faceLayer, constructEdges, nodeLayer);
  constructCubeFocus.textContent = selectedConstructId
    ? `Enfoque ${selectedConstructId} · ${h6Dimensions.find(({ id }) => id === selectedConstructId).name} · ${activeDay.state}`
    : `Estado activo: ${activeDay.edge ? activeDay.edge.join("–") : "A–F"} (${activeDay.state})`;
}

constructCubeReset.addEventListener("click", () => {
  constructCubeRotation = { ...constructCubeInitialRotation };
  selectedConstructId = null;
  updateConstructCuboctahedron(weekDays[currentWeekIndex]);
});

constructCuboctahedron.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || event.target.closest(".construct-cube-node")) {
    return;
  }
  constructCubeDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  constructCuboctahedron.setPointerCapture(event.pointerId);
});
constructCuboctahedron.addEventListener("pointermove", (event) => {
  if (constructCubeDrag === null || event.pointerId !== constructCubeDrag.pointerId) {
    return;
  }
  const deltaX = event.clientX - constructCubeDrag.x;
  const deltaY = event.clientY - constructCubeDrag.y;
  if (Math.abs(deltaX) + Math.abs(deltaY) > 2) {
    constructCubeDrag.moved = true;
  }
  if (event.shiftKey) {
    constructCubeRotation.z += deltaX * 0.01;
  } else {
    constructCubeRotation.y += deltaX * 0.01;
    constructCubeRotation.x += deltaY * 0.01;
  }
  constructCubeDrag.x = event.clientX;
  constructCubeDrag.y = event.clientY;
  updateConstructCuboctahedron(weekDays[currentWeekIndex]);
});
constructCuboctahedron.addEventListener("pointerup", (event) => {
  if (constructCubeDrag === null || event.pointerId !== constructCubeDrag.pointerId) {
    return;
  }
  if (constructCuboctahedron.hasPointerCapture(event.pointerId)) {
    constructCuboctahedron.releasePointerCapture(event.pointerId);
  }
  if (constructCubeDrag.moved) {
    suppressConstructCubeClick = true;
    window.setTimeout(() => {
      suppressConstructCubeClick = false;
    }, 50);
  }
  constructCubeDrag = null;
});
constructCuboctahedron.addEventListener("pointercancel", () => {
  constructCubeDrag = null;
});
constructCuboctahedron.addEventListener("click", (event) => {
  if (suppressConstructCubeClick) {
    event.preventDefault();
    event.stopPropagation();
    suppressConstructCubeClick = false;
  }
}, true);
constructCuboctahedron.addEventListener("keydown", (event) => {
  const rotationStep = 0.12;
  if (event.key === "ArrowLeft") {
    constructCubeRotation.y -= rotationStep;
  } else if (event.key === "ArrowRight") {
    constructCubeRotation.y += rotationStep;
  } else if (event.key === "ArrowUp") {
    constructCubeRotation.x -= rotationStep;
  } else if (event.key === "ArrowDown") {
    constructCubeRotation.x += rotationStep;
  } else {
    return;
  }
  event.preventDefault();
  updateConstructCuboctahedron(weekDays[currentWeekIndex]);
});

const initialCubeRotation = { x: -0.35, y: -0.48, z: 0.08 };
let cubeRotation = { ...initialCubeRotation };
let cubeFrame = null;
let previousFrameTime = 0;
let currentCubeMonth = new Date().getMonth();
let selectedCubeMonth = currentCubeMonth;
let cubeViewMode = "3d";
let cubeDrag = null;
let suppressNextCubeClick = false;

function projectCubeVertex(point, index) {
  if (cubeViewMode === "2d") {
    return {
      x: 260 + (point[0] - point[1]) * 54,
      y: 180 + (point[0] + point[1]) * 26 - point[2] * 58,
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

function updateCubeMonthDetail() {
  const month = cubeMonths[selectedCubeMonth];
  if (!month) {
    return;
  }
  cubeMonth.textContent = `${month.number}. ${month.name}${selectedCubeMonth === currentCubeMonth ? " · hoy" : ""}`;
  cubeLabel.textContent = `Estado ${month.state} · activos ${month.activeConstructs.join("–")} · aristas ${month.activeEdges.map(([source, target]) => `${source}–${target}`).join(" / ")} · peso total Σ${month.weight}.`;
}

function updateMonthlyActivationMatrix() {
  monthlyActivationMatrix.querySelectorAll("tbody tr").forEach((row, index) => {
    const selected = index === selectedCubeMonth;
    const today = index === currentCubeMonth;
    row.classList.toggle("is-selected", selected);
    row.classList.toggle("is-today", today);
    row.setAttribute("aria-selected", String(selected));
    if (today) {
      row.setAttribute("aria-current", "date");
    } else {
      row.removeAttribute("aria-current");
    }
  });
}

function renderMonthlyActivationMatrix() {
  const tableHead = document.createElement("thead");
  const headingRow = document.createElement("tr");
  ["Mes", "A", "B", "C", "D", "E", "F", "Σw"].forEach((label) => {
    const heading = document.createElement("th");
    heading.scope = label === "Mes" ? "col" : "col";
    heading.textContent = label;
    headingRow.append(heading);
  });
  tableHead.append(headingRow);

  const tableBody = document.createElement("tbody");
  cubeMonths.forEach((month, index) => {
    const row = document.createElement("tr");
    row.dataset.monthIndex = String(index);
    row.tabIndex = 0;
    row.setAttribute("aria-label", `${month.name}, estado ${month.state}, peso ${month.weight}`);
    const monthCell = document.createElement("th");
    monthCell.scope = "row";
    monthCell.textContent = `${month.number}. ${month.name.slice(0, 3)}`;
    row.append(monthCell);
    month.state.split("").forEach((bit, bitIndex) => {
      const cell = document.createElement("td");
      cell.textContent = bit;
      cell.classList.toggle("is-on", bit === "1");
      cell.dataset.construct = h6Dimensions[bitIndex].id;
      row.append(cell);
    });
    const weightCell = document.createElement("td");
    weightCell.textContent = String(month.weight);
    weightCell.className = "month-weight";
    row.append(weightCell);
    row.addEventListener("click", () => selectCubeMonth(index));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectCubeMonth(index);
      }
    });
    tableBody.append(row);
  });
  monthlyActivationMatrix.replaceChildren(tableHead, tableBody);
  updateMonthlyActivationMatrix();
}

function selectCubeMonth(index) {
  selectedCubeMonth = index;
  updateCubeMonthDetail();
  updateMonthlyActivationMatrix();
  renderCuboctahedron();
}

function renderCuboctahedron() {
  annualCuboctahedron.classList.toggle("is-rotatable", cubeViewMode === "3d");
  const projected = cubeVertices.map(projectCubeVertex);
  const edgeLayer = createSvgElement("g", { "aria-hidden": "true" });
  const orderedEdges = [...cubeEdges].sort((first, second) =>
    (projected[first[0]].depth + projected[first[1]].depth)
      - (projected[second[0]].depth + projected[second[1]].depth));

  const selectedVertex = cubeMonths[selectedCubeMonth].vertexIndex;
  for (const [first, second] of orderedEdges) {
    const line = createSvgElement("line", {
      x1: projected[first].x,
      y1: projected[first].y,
      x2: projected[second].x,
      y2: projected[second].y,
      class: `cube-edge${first === selectedVertex || second === selectedVertex ? " is-highlighted" : " is-muted"}`,
    });
    edgeLayer.append(line);
  }

  const nodeLayer = createSvgElement("g");
  const orderedMonths = cubeMonths
    .map((month, index) => ({ month, index, projection: projected[month.vertexIndex] }))
    .sort((first, second) => first.projection.depth - second.projection.depth);
  for (const { month, index, projection } of orderedMonths) {
    const group = createSvgElement("g", {
      class: `cube-node${selectedCubeMonth === index ? " is-active" : ""}${currentCubeMonth === index ? " is-today" : ""}`,
      transform: `translate(${projection.x} ${projection.y})`,
      tabindex: "0",
      role: "button",
      "aria-label": `${month.name}, mes ${month.number}, ${month.state.split("").join(" ")}, ${month.activeConstructs.join(", ")} activos${index === currentCubeMonth ? ", mes actual" : ""}`,
      "data-month-index": index,
    });
    group.append(createSvgElement("circle", { r: cubeViewMode === "2d" ? "13" : "16" }));
    const label = createSvgElement("text");
    label.textContent = String(month.number);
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
          x: 260 + Math.cos(angle) * 190,
          y: 180 + Math.sin(angle) * 150,
          ...dimension,
        }];
      }),
    );
    const activationLayer = createSvgElement("g", { "aria-hidden": "true" });
    const activeMonth = cubeMonths[selectedCubeMonth];
    activeMonth.activeConstructs.forEach((id) => {
      const dimension = dimensionPositions.get(id);
      const monthVertex = projected[activeMonth.vertexIndex];
      activationLayer.append(createSvgElement("line", {
        x1: monthVertex.x,
        y1: monthVertex.y,
        x2: dimension.x,
        y2: dimension.y,
        class: "cube-dimension-link is-highlighted",
      }));
    });
    const constructEdgeLayer = createSvgElement("g", { "aria-hidden": "true" });
    constructWeights.forEach((edge) => {
      const source = dimensionPositions.get(edge.source);
      const target = dimensionPositions.get(edge.target);
      const active = activeMonth.activeEdges.some(([first, second]) =>
        (first === edge.source && second === edge.target) || (first === edge.target && second === edge.source));
      constructEdgeLayer.append(createSvgElement("line", {
        x1: source.x,
        y1: source.y,
        x2: target.x,
        y2: target.y,
        class: `cube-construct-edge${active ? " is-active" : ""}`,
        style: `--edge-width: ${1 + edge.weight / 5}px`,
      }));
    });
    const dimensionNodes = createSvgElement("g");
    h6Dimensions.forEach((dimension) => {
      const point = dimensionPositions.get(dimension.id);
      const isActive = activeMonth.activeConstructs.includes(dimension.id);
      const group = createSvgElement("g", {
        class: `annual-dimension-node${isActive ? " is-active" : ""}`,
        transform: `translate(${point.x} ${point.y})`,
        tabindex: "0",
        role: "button",
        "aria-label": `Constructo ${dimension.id}: ${dimension.name}${isActive ? ", activo en " + activeMonth.name : ""}`,
      });
      group.append(createSvgElement("circle", {
        r: "19",
        style: `--node-color: ${dimension.color}`,
      }));
      const label = createSvgElement("text", { x: "0", y: "1" });
      label.textContent = dimension.id;
      group.append(label);
      group.addEventListener("click", () => {
        const matchingMonth = cubeMonths.findIndex((month) => month.activeConstructs.includes(dimension.id));
        if (matchingMonth >= 0) {
          selectCubeMonth(matchingMonth);
        }
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const matchingMonth = cubeMonths.findIndex((month) => month.activeConstructs.includes(dimension.id));
          if (matchingMonth >= 0) {
            selectCubeMonth(matchingMonth);
          }
        }
      });
      dimensionNodes.append(group);
    });
    dimensionLayer.append(constructEdgeLayer, activationLayer, dimensionNodes);
  }

  cubeLayer.replaceChildren(edgeLayer, nodeLayer);
  annualDimensionLayer.replaceChildren(dimensionLayer);
}

function syncCurrentCubeMonth() {
  const monthIndex = new Date().getMonth();
  if (monthIndex === currentCubeMonth) {
    return;
  }
  currentCubeMonth = monthIndex;
  selectedCubeMonth = currentCubeMonth;
  updateCubeMonthDetail();
  updateMonthlyActivationMatrix();
  renderCuboctahedron();
}

window.setInterval(syncCurrentCubeMonth, 60_000);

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
  annualNodeCount.textContent = "12";
  annualEdgeCount.textContent = "24";
  annualDegreeCount.textContent = "4";
  annualDegreeLabel.textContent = "vecinos por mes";
  if (mode === "2d") {
    stopCubeAnimation();
    annualCuboctahedron.setAttribute("aria-label", "Vista 2D del cuboctaedro mensual. Selecciona un mes para ver sus constructos A–F y su activación binaria.");
    cubeInteractionHint.textContent = "Vista 2D: selecciona un mes para mostrar en verde su activación A–F.";
  } else {
    annualCuboctahedron.setAttribute("aria-label", "Cuboctaedro mensual 3D interactivo. Arrastra el fondo para girar; usa flechas y Q o E con el foco. Selecciona un mes para ver su estado.");
    cubeInteractionHint.textContent = "Arrastra el fondo para girar · Shift + arrastre para inclinar · Q/E para rotar · selecciona un mes.";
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
  selectedCubeMonth = currentCubeMonth;
  updateCubeMonthDetail();
  updateMonthlyActivationMatrix();
  renderCuboctahedron();
});

annualCuboctahedron.addEventListener("pointerdown", (event) => {
  if (cubeViewMode !== "3d" || event.button !== 0 || event.target.closest(".cube-node")) {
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
updateDateTimeAndMoon();
renderMonthGraph();
renderMonthlyActivationMatrix();
updateCubeMonthDetail();
renderCuboctahedron();
renderSchlafli();
