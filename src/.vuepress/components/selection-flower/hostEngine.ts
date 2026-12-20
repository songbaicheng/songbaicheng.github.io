/**
 * Local VuePress Theme Hope host adapter for LeiBox `selection-flower`.
 *
 * Embeds the Canvas 2D renderer, deterministic plant generator, 7-color palette,
 * Bezier stems/leaves/petals geometry, sway, whitespace-filtered 160-slot
 * sampling, 0-based document-order text-node indexing, and +3.3/-2.7 grow/un-grow
 * physics from `./official/SelectionFlowerEngine.js`
 * (Provider: LeiBox / ui.byunie.com; Design reference: Omerico
 * https://x.com/omer_assa/status/2083862523640496179/video/1;
 * original design/source license not supplied or independently verified).
 *
 * This file is a local VuePress host adaptation layer (not official upstream
 * VuePress support); `./official/*` remains unmodified reference source and is
 * not directly bundled because it hardcodes an 822x720 Shadow DOM English demo.
 */

interface Plant {
  x: number;
  y: number;
  cx: number;
  cy: number;
  ex: number;
  ey: number;
  direction: 1 | -1;
  petals: number;
  radius: number;
  petalWidth: number;
  leaf: number;
  leaves: [boolean, boolean];
  side: 1 | -1;
  rotation: number;
  colour: string;
  centre: string;
  progress: number;
  target: 0 | 1;
}

export interface HostSelectionFlowerController {
  clear(): void;
  destroy(): void;
}

const CONTENT_SELECTOR = "main.vp-page [vp-content], main.vp-page .theme-hope-content";

const EXCLUDED_SELECTOR =
  "header,#navbar,.vp-navbar,aside,.vp-sidebar,.vp-toc,.vp-toc-placeholder,.vp-toc-wrapper,#toc,footer,input,textarea,select,[contenteditable],[contenteditable='true'],button,summary,[role='button'],pre,code,.vp-code,div[class*='language-'],.shiki,kbd,.katex,.vp-search-modal-wrapper,.vp-search-modal,.vp-color-mode-switch,.byunie-theme-toggle,.vp-copy-code-button,.vp-breadcrumb,.vp-page-title,.vp-page-meta,.page-info,.vp-page-nav,.vp-blog-hero,.vp-blog-home,.vp-article-list,.mermaid-wrapper,.vp-code-tabs-nav";

// Verbatim official LeiBox palette & flower centres
const COLOURS = ["#f21b3f", "#ffb35b", "#f4d64c", "#9bc9ec", "#a47bdf", "#f1afd0", "#fff7db"] as const;
const CENTRES = ["#f6d65d", "#f8b54c", "#f5b4c8"] as const;
const PETAL_FAMILIES = [5, 6, 8, 4, 0] as const;

const clamp = (v: number): number => Math.max(0, Math.min(1, v));

const randomFor = (value: number): (() => number) => {
  let x = value || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
};

function toElement(node: Node | null): Element | null {
  if (!node) return null;
  return node.nodeType === 1 ? (node as Element) : node.parentElement;
}

function outermostExcluded(el: Element, contentRoot: Element): Element | null {
  let found: Element | null = null;
  let cur: Element | null = el;
  while (cur && cur !== contentRoot) {
    if (cur.matches(EXCLUDED_SELECTOR)) {
      found = cur;
    }
    cur = cur.parentElement;
  }
  return found ?? el.closest(EXCLUDED_SELECTOR);
}

function isAtBoundaryStart(node: Node, offset: number, boundary: Element): boolean {
  if (offset !== 0) return false;
  let cur: Node | null = node;
  while (cur && cur !== boundary) {
    if (cur.previousSibling !== null) return false;
    cur = cur.parentNode;
  }
  return cur === boundary;
}

function isAtBoundaryEnd(node: Node, offset: number, boundary: Element): boolean {
  const maxOffset = node.nodeType === 3 ? (node as Text).length : node.childNodes.length;
  if (offset !== maxOffset) return false;
  let cur: Node | null = node;
  while (cur && cur !== boundary) {
    if (cur.nextSibling !== null) return false;
    cur = cur.parentNode;
  }
  return cur === boundary;
}

function rangeOverlapsExcluded(doc: Document, range: Range): boolean {
  const commonEl = toElement(range.commonAncestorContainer);
  if (!commonEl) return true;

  const candidates = commonEl.querySelectorAll(EXCLUDED_SELECTOR);
  if (candidates.length === 0) return false;

  const nodeRange = doc.createRange();
  try {
    for (let i = 0; i < candidates.length; i += 1) {
      const el = candidates[i];
      nodeRange.selectNode(el);
      const strictlyOverlaps =
        range.compareBoundaryPoints(Range.START_TO_END, nodeRange) > 0 &&
        range.compareBoundaryPoints(Range.END_TO_START, nodeRange) < 0;
      if (!strictlyOverlaps) continue;
      if (
        isAtBoundaryStart(range.endContainer, range.endOffset, el) ||
        isAtBoundaryEnd(range.startContainer, range.startOffset, el)
      ) {
        continue;
      }
      return true;
    }
    return false;
  } finally {
    nodeRange.collapse(true);
  }
}

export function mountHostSelectionFlower(canvas: HTMLCanvasElement): HostSelectionFlowerController {
  const doc = canvas.ownerDocument;
  const win = doc.defaultView;
  const ctx = canvas.getContext("2d");

  if (!win || !ctx) {
    return { clear() {}, destroy() {} };
  }

  const plants = new Map<string, Plant>();
  let indexedContent: HTMLElement | null = null;
  let indexedNodes: Text[] = [];

  let seed = 1;
  let session = 0;
  let active = false;
  let dead = false;
  let frame = 0;
  let last = 0;
  let selectionFrame = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let groundContent: HTMLElement | null = null;

  const reduced = (): boolean =>
    typeof win.matchMedia === "function" &&
    win.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isFineHoverPointer = (): boolean =>
    typeof win.matchMedia === "function" &&
    win.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function setGround(el: HTMLElement | null): void {
    if (groundContent && groundContent !== el) {
      delete groundContent.dataset.sfGround;
      groundContent = null;
    }
    if (el && plants.size > 0) {
      el.dataset.sfGround = "true";
      groundContent = el;
    } else if (groundContent && plants.size === 0) {
      delete groundContent.dataset.sfGround;
      groundContent = null;
    }
  }

  function updateState(): void {
    canvas.dataset.plants = String(plants.size);
    canvas.dataset.state = plants.size ? (active ? "growing" : "retracting") : "idle";
    if (plants.size === 0) {
      setGround(null);
    } else if (groundContent) {
      groundContent.dataset.sfGround = "true";
    }
  }

  function request(): void {
    if (!frame && !dead && !doc.hidden && plants.size && !reduced()) {
      frame = win.requestAnimationFrame(tick);
    }
  }

  // --- Verbatim official Canvas 2D geometry & rendering ---
  function point(plant: Plant, t: number): { x: number; y: number } {
    const inv = 1 - t;
    return {
      x: inv * inv * plant.x + 2 * inv * t * plant.cx + t * t * plant.ex,
      y: inv * inv * plant.y + 2 * inv * t * plant.cy + t * t * plant.ey,
    };
  }

  function leaf(plant: Plant, at: number, side: number, progress: number): void {
    if (progress <= 0) return;
    const p = point(plant, at);
    const size = plant.leaf * progress;
    const dx = side * size;
    const dy = plant.direction * size * 0.48;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x + dx * 0.1, p.y + dy * 1.8, p.x + dx, p.y + dy);
    ctx.quadraticCurveTo(p.x + dx * 0.85, p.y - dy * 0.18, p.x, p.y);
    ctx.fillStyle = "#6fbe72";
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#243725";
    ctx.stroke();
  }

  function draw(plant: Plant, now: number): void {
    const g = plant.progress;
    const s = clamp(g / 0.62);
    if (s <= 0) return;
    ctx.beginPath();
    ctx.moveTo(plant.x, plant.y);
    for (let i = 1; i <= 28; i += 1) {
      const p2 = point(plant, (s * i) / 28);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#24482c";
    ctx.stroke();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = "#67b868";
    ctx.stroke();
    if (plant.leaves[0]) leaf(plant, 0.42, plant.side, clamp((g - 0.22) / 0.34));
    if (plant.leaves[1]) leaf(plant, 0.7, -plant.side, clamp((g - 0.34) / 0.34));
    const p = point(plant, s);
    const sway =
      active && !reduced()
        ? Math.sin(now * 9e-3 + plant.rotation) * 1.25 * clamp((g - 0.5) * 2)
        : 0;
    ctx.save();
    ctx.translate(p.x + sway, p.y);
    ctx.rotate(plant.rotation);
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = "#20241b";
    const bud = clamp((g - 0.25) / 0.22) * Math.min(plant.radius * 0.24, 3.5);
    if (bud > 0.05) {
      ctx.beginPath();
      ctx.ellipse(0, 0, bud, bud * 1.25, 0, 0, Math.PI * 2);
      ctx.fillStyle = plant.colour;
      ctx.fill();
      ctx.stroke();
    }
    for (let k = 0; k < plant.petals; k += 1) {
      const t = clamp((g - 0.42 - k * 0.027) / 0.32);
      if (!t) continue;
      const a = t - 1;
      const open = 1 + 2.1 * a * a * a + 1.1 * a * a;
      const angle = (2 * Math.PI * k) / plant.petals;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(
        plant.radius * 0.6 * open,
        0,
        Math.max(0.05, plant.radius * 0.64 * open),
        Math.max(0.05, plant.radius * plant.petalWidth * open),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = plant.colour;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    const core = plant.petals ? clamp((g - 0.54) / 0.3) * plant.radius * 0.25 : 0;
    if (core > 0.05) {
      ctx.beginPath();
      ctx.arc(0, 0, core, 0, Math.PI * 2);
      ctx.fillStyle = plant.centre;
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function paint(now = 0): void {
    ctx.clearRect(0, 0, width, height);
    for (const plant of plants.values()) draw(plant, now);
    updateState();
  }

  function tick(now: number): void {
    frame = 0;
    if (dead || doc.hidden) return;
    const dt = Math.min(last ? (now - last) / 1e3 : 1 / 60, 0.04);
    last = now;
    for (const [key, plant] of plants) {
      plant.progress = clamp(plant.progress + (plant.target ? 3.3 : -2.7) * dt);
      if (!plant.target && plant.progress === 0) plants.delete(key);
    }
    if (plants.size === 0) last = 0;
    paint(now);
    request();
  }
  // --- End verbatim official renderer & physics ---

  function getValidArticleSelection(): { range: Range; content: HTMLElement } | null {
    const sel = doc.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;

    const range = sel.getRangeAt(0);
    if (range.collapsed) return null;

    const startEl = toElement(range.startContainer);
    const endEl = toElement(range.endContainer);
    if (!startEl || !endEl) return null;

    const startContent = startEl.closest<HTMLElement>(CONTENT_SELECTOR);
    const endContent = endEl.closest<HTMLElement>(CONTENT_SELECTOR);
    if (!startContent || !endContent || startContent !== endContent) return null;

    const startExcluded = outermostExcluded(startEl, startContent);
    if (startExcluded && !isAtBoundaryEnd(range.startContainer, range.startOffset, startExcluded)) {
      return null;
    }

    const endExcluded = outermostExcluded(endEl, endContent);
    if (endExcluded && !isAtBoundaryStart(range.endContainer, range.endOffset, endExcluded)) {
      return null;
    }

    if (rangeOverlapsExcluded(doc, range)) {
      return null;
    }

    return { range, content: startContent };
  }

  function buildTextNodes(content: HTMLElement): Text[] {
    const nodes: Text[] = [];
    const walker = doc.createTreeWalker(content, 4);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      nodes.push(node as Text);
    }
    indexedContent = content;
    indexedNodes = nodes;
    return nodes;
  }

  function clearAll(): void {
    active = false;
    if (frame) {
      win.cancelAnimationFrame(frame);
      frame = 0;
    }
    if (selectionFrame) {
      win.cancelAnimationFrame(selectionFrame);
      selectionFrame = 0;
    }
    last = 0;
    indexedContent = null;
    indexedNodes = [];
    plants.clear();
    paint();
  }

  function release(): void {
    active = false;
    for (const plant of plants.values()) plant.target = 0;
    if (reduced()) {
      clearAll();
      return;
    }
    updateState();
    request();
  }

  function begin(content: HTMLElement): void {
    active = true;
    seed = (Math.random() * 4294967295) >>> 0;
    session += 1;
    for (const plant of plants.values()) plant.target = 0;
    groundContent = content;
    buildTextNodes(content);
  }

  function sync(): void {
    selectionFrame = 0;
    if (dead) return;
    if (reduced()) {
      clearAll();
      return;
    }

    const valid = getValidArticleSelection();
    if (!valid) {
      for (const plant of plants.values()) plant.target = 0;
      updateState();
      request();
      return;
    }
    if (!active) return;

    const { range, content } = valid;
    const nodes =
      indexedContent === content && indexedNodes.length > 0 && indexedContent.isConnected
        ? indexedNodes
        : buildTextNodes(content);

    // Match official SelectionFlowerEngine.js lines 139-148:
    // 0-based document-order text node index, whitespace regex filter (in-memory single-char check only;
    // never logs, stores, transmits, or calls selection.toString()), and 160-slot stride sampling.
    const selected: { text: Text; index: number; i: number }[] = [];
    nodes.forEach((text, index) => {
      if (!range.intersectsNode(text)) return;
      const parentEl = text.parentElement;
      if (parentEl && outermostExcluded(parentEl, content)) return;
      const from = text === range.startContainer ? range.startOffset : 0;
      const to = text === range.endContainer ? range.endOffset : text.length;
      for (let i = from; i < to; i += 1) {
        if (!/\s/.test(text.data[i])) {
          selected.push({ text, index, i });
        }
      }
    });

    const stride = Math.max(1, Math.ceil(selected.length / 160));
    const wanted = new Set<string>();
    const charRange = doc.createRange();
    try {
      for (let sIdx = 0; sIdx < selected.length; sIdx += stride) {
        const { text, index, i } = selected[sIdx];
        const key = `${session}:${index}:${i}`;
        const rng = randomFor(seed ^ Math.imul(index + 1, 73856093) ^ Math.imul(i + 1, 19349663));
        if (rng() > 0.65) continue;
        wanted.add(key);
        const existing = plants.get(key);
        if (existing) {
          existing.target = 1;
          continue;
        }
        charRange.setStart(text, i);
        charRange.setEnd(text, i + 1);
        const r = charRange.getBoundingClientRect();
        if (!r.width) continue;
        if (r.bottom < -60 || r.top > height + 60 || r.right < -60 || r.left > width + 60) {
          continue;
        }
        const direction: 1 | -1 = rng() < 0.38 ? 1 : -1;
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const length = 16 + rng() * 40;
        const bend = (rng() - 0.5) * 60;
        const family = Math.floor(rng() * 5);
        const petals = PETAL_FAMILIES[family];
        const size = rng();
        const radius =
          family === 4
            ? 4 + rng() * 2
            : size < 0.35
              ? 5 + rng() * 5
              : size < 0.8
                ? 10 + rng() * 7
                : 18 + rng() * 5;
        const curve = (rng() - 0.5) * 24;
        plants.set(key, {
          x,
          y,
          cx: x + bend * 0.35 + curve,
          cy: y + direction * length * 0.48,
          ex: x + bend,
          ey: y + direction * length,
          direction,
          petals,
          radius,
          petalWidth: family === 2 ? 0.28 : 0.46,
          leaf: 7 + rng() * 8,
          leaves: [rng() < 0.65, rng() < 0.35],
          side: rng() < 0.5 ? -1 : 1,
          rotation: rng() * Math.PI * 2,
          colour: COLOURS[Math.floor(rng() * COLOURS.length)],
          centre: CENTRES[Math.floor(rng() * CENTRES.length)],
          progress: 0,
          target: 1,
        });
      }
    } finally {
      charRange.collapse(true);
    }

    for (const [key, plant] of plants) {
      if (!wanted.has(key)) plant.target = 0;
    }

    canvas.dataset.selected = String(selected.length);
    setGround(content);
    paint(win.performance.now());
    request();
  }

  function resize(): void {
    width = win.innerWidth || 1;
    height = win.innerHeight || 1;
    dpr = Math.min(win.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (plants.size > 0) {
      clearAll();
    } else {
      paint();
    }
  }

  function handlePointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    if (event.pointerType && event.pointerType !== "mouse") return;
    if (!isFineHoverPointer() || reduced()) return;

    const targetEl = event.target instanceof Element ? event.target : null;
    if (!targetEl) return;
    const pageEl = targetEl.closest<HTMLElement>("main.vp-page");
    if (!pageEl) return;
    const contentEl = targetEl.closest<HTMLElement>(CONTENT_SELECTOR) ?? pageEl.querySelector<HTMLElement>(CONTENT_SELECTOR);
    if (!contentEl) return;
    if (outermostExcluded(targetEl, contentEl)) return;

    begin(contentEl);
  }

  function handlePointerUp(): void {
    if (!active) return;
    sync();
    release();
  }

  function handlePointerCancel(): void {
    if (!active) return;
    release();
  }

  function handleSelectionChange(): void {
    if (!active) {
      if (plants.size > 0) {
        const sel = doc.getSelection();
        if (!sel || sel.isCollapsed) {
          for (const plant of plants.values()) plant.target = 0;
          request();
        }
      }
      return;
    }
    if (!selectionFrame) {
      selectionFrame = win.requestAnimationFrame(sync);
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape" && (active || plants.size > 0)) {
      release();
    }
  }

  function handleScroll(): void {
    if (active || plants.size > 0) {
      clearAll();
    }
  }

  function handleVisibilityChange(): void {
    if (doc.hidden) {
      clearAll();
    }
  }

  const reducedMedia =
    typeof win.matchMedia === "function"
      ? win.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  function handleReducedChange(): void {
    if (reduced()) clearAll();
  }

  doc.addEventListener("pointerdown", handlePointerDown, { passive: true });
  win.addEventListener("pointerup", handlePointerUp, { passive: true });
  win.addEventListener("pointercancel", handlePointerCancel, { passive: true });
  win.addEventListener("blur", handlePointerCancel, { passive: true });
  doc.addEventListener("selectionchange", handleSelectionChange, { passive: true });
  doc.addEventListener("keydown", handleKeyDown, { passive: true });
  doc.addEventListener("visibilitychange", handleVisibilityChange, { passive: true });
  win.addEventListener("scroll", handleScroll, { passive: true, capture: true });
  win.addEventListener("resize", resize, { passive: true });
  reducedMedia?.addEventListener("change", handleReducedChange);

  resize();

  return {
    clear: clearAll,
    destroy(): void {
      if (dead) return;
      dead = true;
      clearAll();
      doc.removeEventListener("pointerdown", handlePointerDown);
      win.removeEventListener("pointerup", handlePointerUp);
      win.removeEventListener("pointercancel", handlePointerCancel);
      win.removeEventListener("blur", handlePointerCancel);
      doc.removeEventListener("selectionchange", handleSelectionChange);
      doc.removeEventListener("keydown", handleKeyDown);
      doc.removeEventListener("visibilitychange", handleVisibilityChange);
      win.removeEventListener("scroll", handleScroll, true);
      win.removeEventListener("resize", resize);
      reducedMedia?.removeEventListener("change", handleReducedChange);
    },
  };
}
