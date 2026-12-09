export type InstrumentMode = 'hero' | 'roots' | 'ai-workflows' | 'warden' | 'visual-ai' | 'airtek';

const SEAFOAM = '#3BE8B0';
const CYAN = '#5CE1E6';
const COBALT = '#3C82E6';
const ALERT = '#EB5E3E';
const IVORY = '#E6EFF2';
const MUTED = 'rgba(230, 239, 242, 0.42)';

/**
 * Renders crisp tactical telemetry onto an offscreen canvas (no glitch noise).
 */
export function renderOpticalScreen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mode: InstrumentMode,
  time: number,
  pointerX: number,
  pointerY: number,
): void {
  ctx.fillStyle = '#071015';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(92, 225, 230, 0.075)';
  ctx.lineWidth = 1;
  const step = 48;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(59, 232, 176, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  ctx.fillStyle = SEAFOAM;
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText(`MODE // ${mode.toUpperCase()}`, 34, 46);

  ctx.fillStyle = MUTED;
  ctx.textAlign = 'right';
  ctx.fillText('OPTICAL SYNC', width - 34, 46);
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(92, 225, 230, 0.16)';
  ctx.beginPath();
  ctx.moveTo(32, 60);
  ctx.lineTo(width - 32, 60);
  ctx.stroke();

  if (mode === 'hero') {
    drawOpticalScope(ctx, width, height, time, pointerX, pointerY);
  } else if (mode === 'roots') {
    drawSubstrateLayers(ctx, width, height, time);
  } else if (mode === 'ai-workflows') {
    drawAiWorkflows(ctx, width, height, time);
  } else if (mode === 'warden') {
    drawWardenPulse(ctx, width, height, time);
  } else if (mode === 'visual-ai') {
    drawVisualPerimeter(ctx, width, height, time, pointerX, pointerY);
  } else {
    drawCyberbrainRag(ctx, width, height, time);
  }

  ctx.fillStyle = MUTED;
  ctx.font = '400 12px "IBM Plex Mono", monospace';
  ctx.fillText('SYSTEM TELEMETRY', 34, height - 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = mode === 'visual-ai' ? ALERT : SEAFOAM;
  ctx.fillText(mode === 'visual-ai' ? 'LOCK_ACTIVE' : 'ONLINE', width - 34, height - 30);
  ctx.textAlign = 'left';
}

function drawOpticalScope(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  px: number,
  py: number,
): void {
  const cx = width * 0.5 + px * 16;
  const cy = height * 0.52 + py * 12;

  ctx.save();
  ctx.strokeStyle = SEAFOAM;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 44; x <= width - 44; x += 4) {
    const norm = (x - 44) / (width - 88);
    const env = Math.sin(norm * Math.PI);
    const y =
      cy +
      Math.sin(norm * 10 + time * 1.9 + px * 1.4) * 44 * env +
      Math.cos(norm * 20 - time * 1.2) * 12 * env;
    if (x === 44) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = 44; x <= width - 44; x += 4) {
    const norm = (x - 44) / (width - 88);
    const env = Math.sin(norm * Math.PI);
    const y = cy + Math.cos(norm * 8 - time * 1.4) * 28 * env;
    if (x === 44) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(92, 225, 230, 0.34)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(59, 232, 176, 0.25)';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, 62, time * 0.4, time * 0.4 + Math.PI * 1.5);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = IVORY;
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText('TACHIKOMA // STANDBY', 44, 102);
}

function drawSubstrateLayers(
  ctx: CanvasRenderingContext2D,
  width: number,
  _height: number,
  time: number,
): void {
  const layers = [
    { label: 'AUTH GATEWAY & BOUNDARIES', color: CYAN, speed: 1.4 },
    { label: 'DOMAIN SERVICES', color: SEAFOAM, speed: 2.0 },
    { label: 'STREAMING & QUEUES', color: COBALT, speed: 1.2 },
    { label: 'STORAGE & TELEMETRY', color: IVORY, speed: 0.9 },
  ];

  const startY = 104;
  const boxH = 66;
  const gap = 16;

  layers.forEach((layer, idx) => {
    const y = startY + idx * (boxH + gap);
    ctx.strokeStyle = 'rgba(92, 225, 230, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(46, y, width - 92, boxH);

    ctx.fillStyle = 'rgba(59, 232, 176, 0.03)';
    ctx.fillRect(46, y, width - 92, boxH);

    ctx.fillStyle = layer.color;
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText(layer.label, 66, y + 38);

    const travel = ((time * layer.speed * 0.35 + idx * 0.22) % 1) * 180;
    const barX = width - 250;
    ctx.strokeStyle = 'rgba(230, 239, 242, 0.16)';
    ctx.beginPath();
    ctx.moveTo(barX, y + 33);
    ctx.lineTo(barX + 180, y + 33);
    ctx.stroke();

    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.arc(barX + travel, y + 33, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawAiWorkflows(
  ctx: CanvasRenderingContext2D,
  _width: number,
  _height: number,
  time: number,
): void {
  ctx.fillStyle = IVORY;
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText('AI WORKFLOWS // PIPELINE ORCHESTRATION', 44, 102);

  const stages = [
    { x: 110, y: 260, label: 'INGEST', color: CYAN },
    { x: 265, y: 185, label: 'RETRIEVE', color: COBALT },
    { x: 265, y: 335, label: 'VISION', color: SEAFOAM },
    { x: 455, y: 260, label: 'GUARDRAIL', color: IVORY },
    { x: 635, y: 260, label: 'DISPATCH', color: SEAFOAM },
  ];

  const links = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4],
  ];

  links.forEach(([a, b], i) => {
    const na = stages[a];
    const nb = stages[b];
    ctx.strokeStyle = 'rgba(92, 225, 230, 0.26)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(na.x, na.y);
    ctx.lineTo(nb.x, nb.y);
    ctx.stroke();

    const t = (time * 0.65 + i * 0.18) % 1;
    ctx.fillStyle = CYAN;
    ctx.beginPath();
    ctx.arc(na.x + (nb.x - na.x) * t, na.y + (nb.y - na.y) * t, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  stages.forEach((s) => {
    ctx.fillStyle = '#081116';
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = s.color;
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.label, s.x, s.y + 42);
  });
  ctx.textAlign = 'left';
}

function drawWardenPulse(
  ctx: CanvasRenderingContext2D,
  width: number,
  _height: number,
  time: number,
): void {
  ctx.fillStyle = IVORY;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('WARDEN // HTTP LOGGER', 44, 102);

  const bars = 26;
  const chartX = 44;
  const chartW = width - 88;
  const barW = chartW / bars - 6;
  const baseY = 300;

  for (let i = 0; i < bars; i++) {
    const wave =
      Math.abs(Math.sin(i * 0.45 + time * 2.2)) * 90 +
      Math.abs(Math.cos(i * 0.9 - time * 1.1)) * 35 +
      24;
    ctx.fillStyle = wave > 128 ? ALERT : SEAFOAM;
    ctx.fillRect(chartX + i * (barW + 6), baseY - wave, barW, wave);
  }

  const metrics = [
    ['STORAGE', 'SQLite WAL'],
    ['FIELDS', 'Masked'],
    ['UI ROUTE', '/warden'],
  ];
  metrics.forEach(([k, v], idx) => {
    const x = 44 + idx * 232;
    ctx.strokeStyle = 'rgba(59, 232, 176, 0.25)';
    ctx.strokeRect(x, 336, 216, 78);
    ctx.fillStyle = MUTED;
    ctx.font = '400 12px "IBM Plex Mono", monospace';
    ctx.fillText(k, x + 16, 364);
    ctx.fillStyle = IVORY;
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillText(v, x + 16, 396);
  });
}

function drawVisualPerimeter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  px: number,
  py: number,
): void {
  ctx.strokeStyle = 'rgba(235, 94, 62, 0.55)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(86, 118, width - 172, height - 210);
  ctx.setLineDash([]);

  ctx.fillStyle = ALERT;
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText('EDGE-PI-01 // OPTICAL MONITORING', 100, 142);

  const bx1 = width * 0.34 + Math.sin(time * 0.85) * 40 + px * 12;
  const by1 = height * 0.5 + Math.cos(time * 0.65) * 18 + py * 10;
  drawTargetCorners(ctx, bx1, by1, 132, 152, 'SUBJECT · 0.94', SEAFOAM);

  const bx2 = width * 0.67 + Math.cos(time * 0.6) * 28;
  const by2 = height * 0.54 + Math.sin(time * 0.75) * 18;
  drawTargetCorners(ctx, bx2, by2, 110, 118, 'THRESHOLD · HIGH', CYAN);
}

function drawTargetCorners(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  label: string,
  color: string,
): void {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const c = 18;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(x, y + c);
  ctx.lineTo(x, y);
  ctx.lineTo(x + c, y);

  ctx.moveTo(x + w - c, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + c);

  ctx.moveTo(x + w, y + h - c);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - c, y + h);

  ctx.moveTo(x + c, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = '500 12px "IBM Plex Mono", monospace';
  ctx.fillText(label, x, y - 8);
}

function drawCyberbrainRag(
  ctx: CanvasRenderingContext2D,
  _width: number,
  _height: number,
  time: number,
): void {
  const nodes = [
    { x: 130, y: 260, label: 'AD AUTH', color: COBALT },
    { x: 300, y: 170, label: 'POLICY SCOPE', color: IVORY },
    { x: 300, y: 345, label: 'NET TOOLS', color: IVORY },
    { x: 490, y: 255, label: 'VECTOR CHUNKS', color: CYAN },
    { x: 650, y: 255, label: 'RAG ANSWER', color: SEAFOAM },
  ];

  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4],
  ];

  edges.forEach(([a, b], i) => {
    const na = nodes[a];
    const nb = nodes[b];
    ctx.strokeStyle = 'rgba(230, 239, 242, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(na.x, na.y);
    ctx.lineTo(nb.x, nb.y);
    ctx.stroke();

    const t = (time * 0.55 + i * 0.2) % 1;
    const px = na.x + (nb.x - na.x) * t;
    const py = na.y + (nb.y - na.y) * t;
    ctx.fillStyle = SEAFOAM;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  nodes.forEach((n) => {
    ctx.fillStyle = '#081116';
    ctx.strokeStyle = n.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(n.x, n.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = n.color;
    ctx.font = '500 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(n.label, n.x, n.y + 44);
  });
  ctx.textAlign = 'left';

  ctx.fillStyle = IVORY;
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText('AIRTEK // GROUNDED KNOWLEDGE GRAPH', 44, 102);
}
