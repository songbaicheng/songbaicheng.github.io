/**
 * Local VuePress Theme Hope host motion engine for LeiBox `glass-tab-menu`.
 *
 * Preserves the spring-physics core from `./official/GlassTabMenuEngine.js`:
 * - Provider: LeiBox (https://ui.byunie.com/docs/animations/glass-tab-menu)
 * - Design reference: solutionb (https://x.com/SolutionB2u/status/2113575003341881728/video/1)
 * - License notice: Retain source notices and design-reference attribution;
 *   no blanket license is assigned by the catalog.
 *
 * Host adaptations:
 * - Anchors `.gt-panel` at `top: 0` (downward morph for top-navbar placement).
 * - Measures variable-width Chinese tab links dynamically via ResizeObserver.
 * - Supports empty selection (`activeIndex < 0`) on routes outside the 4 primary tabs.
 * - Snaps instantaneously without overshoot, blur, scale, or rotation animation under
 *   `prefers-reduced-motion: reduce`.
 */

export interface GlassTabMotionElements {
  root: HTMLElement;
  cluster: HTMLElement;
  panel: HTMLElement;
  tabs: HTMLElement;
  indicator: HTMLElement;
  lens: HTMLElement;
  toggle: HTMLButtonElement;
  plus: HTMLElement;
  menu: HTMLElement;
  getTabElements: () => HTMLElement[];
  getActionElements: () => HTMLElement[];
  onOpenStateChange?: (open: boolean) => void;
}

export interface GlassTabMotionController {
  setSelected(index: number, immediate?: boolean): void;
  setOpen(open: boolean, focusActionIndex?: number): void;
  isOpen(): boolean;
  measure(): void;
  destroy(): void;
}

interface SpringState {
  p: number;
  v: number;
  target: number;
}

interface TabMetric {
  left: number;
  width: number;
}

const clamp = (n: number, a = 0, b = 1): number => Math.min(b, Math.max(a, n));

const smooth = (a: number, b: number, n: number): number => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Exact spring integrator from official/GlassTabMenuEngine.js
function step(state: SpringState, h: number, stiffness: number, damping: number): boolean {
  state.v += ((state.target - state.p) * stiffness - state.v * damping) * h;
  state.p += state.v * h;
  if (Math.abs(state.p - state.target) < 0.0001 && Math.abs(state.v) < 0.001) {
    state.p = state.target;
    state.v = 0;
  }
  return state.p !== state.target || state.v !== 0;
}

export function createGlassTabMotion(
  els: GlassTabMotionElements,
  initialIndex: number,
): GlassTabMotionController {
  const media =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  const isReduced = (): boolean => Boolean(media?.matches);

  const opening: SpringState = { p: 0, v: 0, target: 0 };
  const selection: SpringState = {
    p: Math.max(0, initialIndex),
    v: 0,
    target: Math.max(0, initialIndex),
  };
  const compression: SpringState = { p: 0, v: 0, target: 0 };
  const press: SpringState = { p: 0, v: 0, target: 0 };
  const content: SpringState = { p: 0, v: 0, target: 0 };

  let hasSelection = initialIndex >= 0;
  let selectedIndex = initialIndex;
  let frame = 0;
  let last = 0;
  let destroyed = false;
  let menuFocus = -1;
  let morphDelay = 0;
  let pendingKick = 0;
  let compressionDelay = 0;
  let contentDelay = 0;

  let baseWidth = 340;
  let closedHeight = 46;
  let expandedHeight = 152;
  let tabMetrics: TabMetric[] = [];

  function measure(): void {
    if (destroyed) return;
    const tabEls = els.getTabElements();
    const tabsRect = els.tabs.getBoundingClientRect();

    // Use offsetWidth/offsetHeight so in-flight CSS scale transforms never skew measurements
    const measuredTabsW = els.tabs.offsetWidth || Math.round(tabsRect.width) || 340;
    const measuredTabsH = els.tabs.offsetHeight || Math.round(tabsRect.height) || 46;

    baseWidth = Math.max(220, measuredTabsW);
    closedHeight = Math.max(38, measuredTabsH);

    // Keep panel wrapper slot fixed at closedWidth so flex/grid neighbors never jitter during morph
    els.cluster.style.setProperty("--gt-panel-base-w", `${baseWidth}px`);
    els.cluster.style.setProperty("--gt-panel-base-h", `${closedHeight}px`);
    els.menu.style.width = `${baseWidth}px`;

    const measuredMenuH = els.menu.offsetHeight || els.menu.scrollHeight || 152;
    expandedHeight = Math.max(closedHeight + 84, measuredMenuH);

    tabMetrics = tabEls.map((el) => ({
      left: el.offsetLeft,
      width: el.offsetWidth,
    }));

    draw();
  }

  function focusAction(index: number): void {
    const actions = els.getActionElements();
    if (actions.length === 0) return;
    const safeIdx = clamp(index, 0, actions.length - 1);
    actions.forEach((node, i) => {
      node.tabIndex = i === safeIdx ? 0 : -1;
    });
    actions[safeIdx]?.focus();
  }

  function interpolateSelection(p: number): { left: number; width: number } {
    if (tabMetrics.length === 0) return { left: 4, width: 72 };
    if (tabMetrics.length === 1) return tabMetrics[0];

    const maxSeg = tabMetrics.length - 2;
    const seg = clamp(Math.floor(p), 0, maxSeg);
    const t = p - seg;
    const a = tabMetrics[seg];
    const b = tabMetrics[seg + 1];
    return {
      left: a.left + (b.left - a.left) * t,
      width: Math.max(32, a.width + (b.width - a.width) * t),
    };
  }

  function draw(): void {
    if (destroyed) return;
    const reduced = isReduced();
    const p = clamp(opening.p);
    const c = reduced ? 0 : clamp(compression.p, -0.02, 0.47);
    // Keep compression faithful to official glass-tab-menu while preventing horizontal text clipping
    const width = baseWidth * (1 - c * 0.55);
    const height =
      closedHeight +
      (expandedHeight - closedHeight) * (reduced ? p : clamp(opening.p, 0, 1.02));
    const travel = reduced ? 0 : clamp(Math.abs(selection.v) / 7);
    const reveal = clamp(content.p);
    const openTarget = Boolean(opening.target);

    // Proportional radius morph (official: 73.5 -> 86 on 147px height)
    const closedRadius = closedHeight / 2;
    const expandedRadius = Math.min(26, closedRadius + 3);
    const radius = closedRadius + (expandedRadius - closedRadius) * p;

    els.panel.style.width = `${width.toFixed(2)}px`;
    els.panel.style.left = `${((baseWidth - width) / 2).toFixed(2)}px`;
    els.panel.style.height = `${height.toFixed(2)}px`;
    els.panel.style.borderRadius = `${radius.toFixed(2)}px`;

    // Proportional cross-fade & blur (official: 22px on 147px height -> ~7px on 46px height)
    const blurScale = Math.max(4, (closedHeight / 147) * 22);
    const blur = reduced ? 0 : blurScale * Math.sin(p * Math.PI);
    const menuBlur = reduced ? 0 : blurScale * (1 - reveal);

    els.tabs.style.transform = reduced
      ? "translateX(-50%)"
      : `translateX(-50%) scaleX(${(width / baseWidth).toFixed(4)})`;
    els.tabs.style.opacity = String(reduced ? (openTarget ? 0 : 1) : 1 - smooth(0.03, 0.39, p));
    els.tabs.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";

    els.menu.style.transform = reduced
      ? "translateX(-50%)"
      : `translateX(-50%) scale(${(width / baseWidth).toFixed(4)}, ${(height / expandedHeight).toFixed(4)})`;
    els.menu.style.opacity = String(reduced ? (openTarget ? 1 : 0) : reveal);
    els.menu.style.filter = menuBlur > 0.05 ? `blur(${menuBlur.toFixed(2)}px)` : "none";

    const menuInteractive = openTarget && (reduced || reveal > 0.62);
    els.menu.style.pointerEvents = menuInteractive ? "auto" : "none";
    els.menu.inert = !menuInteractive;
    els.tabs.inert = openTarget || (!reduced && p > 0.38);

    // Sliding selection pill & refraction lens
    if (hasSelection && tabMetrics.length > 0) {
      const metric = interpolateSelection(selection.p);
      const transform = reduced
        ? `translateX(${metric.left.toFixed(2)}px)`
        : `translateX(${metric.left.toFixed(2)}px) scale(${(1 + travel * 0.08).toFixed(4)}, ${(1 + travel * 0.25).toFixed(4)})`;

      els.indicator.style.width = `${metric.width.toFixed(2)}px`;
      els.indicator.style.transform = transform;
      els.indicator.style.opacity = "1";
      els.indicator.style.setProperty("--gt-travel", travel.toFixed(4));

      els.lens.style.width = `${metric.width.toFixed(2)}px`;
      els.lens.style.transform = transform;
      els.lens.style.opacity = reduced ? "0" : travel.toFixed(4);
    } else {
      els.indicator.style.opacity = "0";
      els.indicator.style.setProperty("--gt-travel", "0.0000");
      els.lens.style.opacity = "0";
    }

    // Toggle `+` button rotation & spring pulse
    const pulse = reduced ? 0 : clamp(press.p, 0, 0.48);
    els.plus.style.transform = reduced
      ? openTarget
        ? "rotate(45deg)"
        : "none"
      : `rotate(${(45 * p).toFixed(2)}deg)`;
    els.toggle.style.transform = reduced
      ? "none"
      : pulse > 0.001
        ? `scale(${(1 + pulse * 0.34).toFixed(4)})`
        : "none";
    els.toggle.style.setProperty("--gt-pulse", pulse.toFixed(4));

    els.root.dataset.content = reveal.toFixed(4);
    els.root.dataset.progress = p.toFixed(4);
    els.root.dataset.selection = String(selectedIndex);
    els.root.dataset.indicator = selection.p.toFixed(4);
    els.root.dataset.open = String(openTarget);
    els.root.dataset.reducedMotion = String(reduced);

    if (menuFocus >= 0 && (reduced || reveal > 0.75)) {
      const idx = menuFocus;
      menuFocus = -1;
      focusAction(idx);
    }
  }

  function settle(): void {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    last = 0;
    morphDelay = 0;
    pendingKick = 0;
    compressionDelay = 0;
    contentDelay = 0;
    for (const state of [opening, selection, compression, press, content]) {
      state.p = state.target;
      state.v = 0;
    }
    draw();
    els.root.dataset.moving = "false";
  }

  function tick(time: number): void {
    frame = 0;
    if (destroyed) return;
    if (isReduced()) {
      settle();
      return;
    }

    const dt = Math.min(0.032, (time - (last || time - 16)) / 1000);
    last = time;
    let moving = false;

    // Exact 3-substep spring loop & constants from official/GlassTabMenuEngine.js
    for (let i = 0; i < 3; i += 1) {
      const h = dt / 3;
      if (morphDelay > 0) {
        morphDelay = Math.max(0, morphDelay - h);
        moving = true;
      } else {
        moving = step(opening, h, 400, 26) || moving;
      }

      if (compressionDelay > 0) {
        compressionDelay = Math.max(0, compressionDelay - h);
        moving = true;
      } else if (pendingKick) {
        compression.v = Math.min(20, compression.v + pendingKick);
        pendingKick = 0;
      }

      if (contentDelay > 0) {
        contentDelay = Math.max(0, contentDelay - h);
        moving = true;
      } else {
        moving = step(content, h, 480, 30) || moving;
      }

      moving = step(selection, h, 330, 26) || moving;
      moving = step(compression, h, 400, 22) || moving;
      moving = step(press, h, 420, 24) || moving;
    }

    draw();
    els.root.dataset.moving = String(moving);
    if (moving) {
      frame = requestAnimationFrame(tick);
    } else {
      last = 0;
    }
  }

  function wake(): void {
    if (destroyed) return;
    if (isReduced()) {
      settle();
      return;
    }
    els.root.dataset.moving = "true";
    if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  function setOpen(value: boolean, focusActionIndex = -1): void {
    if (destroyed) return;
    const next = Number(value);
    const reduced = isReduced();
    if (next !== opening.target && !reduced) {
      const gap = Math.abs(next - opening.p);
      morphDelay = gap > 0.95 ? 0.075 : 0;
      compressionDelay = gap > 0.95 ? 0.09 : 0;
      contentDelay = next && gap > 0.95 ? 0.17 : 0;
      pendingKick = 17 * gap;
      press.v = Math.min(18, press.v + 16);
    }

    opening.target = next;
    content.target = next;
    menuFocus = value ? focusActionIndex : -1;

    const actions = els.getActionElements();
    if (!value && document.activeElement && actions.includes(document.activeElement as HTMLElement)) {
      els.toggle.focus();
    }
    if (!value) {
      actions.forEach((node) => {
        node.tabIndex = -1;
      });
    } else {
      actions.forEach((node) => {
        node.tabIndex = 0;
      });
    }

    els.onOpenStateChange?.(value);
    draw();
    wake();
  }

  function setSelected(index: number, immediate = false): void {
    if (destroyed) return;
    selectedIndex = index;
    if (index < 0) {
      hasSelection = false;
      draw();
      return;
    }

    const wasHidden = !hasSelection;
    hasSelection = true;
    selection.target = index;

    if (immediate || wasHidden || isReduced()) {
      selection.p = index;
      selection.v = 0;
      draw();
      return;
    }
    wake();
  }

  const syncMotion = (): void => {
    if (isReduced()) settle();
    else wake();
  };

  media?.addEventListener("change", syncMotion);

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          measure();
        })
      : null;

  resizeObserver?.observe(els.tabs);
  resizeObserver?.observe(els.menu);

  const onResize = (): void => {
    measure();
  };
  window.addEventListener("resize", onResize, { passive: true });

  const onPageHide = (): void => {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
  window.addEventListener("pagehide", onPageHide);

  measure();
  els.root.dataset.moving = "false";
  els.root.dataset.motionReady = "true";

  // Re-measure once fonts settle so Chinese glyph metrics stay pixel-accurate
  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!destroyed) measure();
    });
  }

  return {
    setSelected,
    setOpen,
    isOpen: () => Boolean(opening.target),
    measure,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      resizeObserver?.disconnect();
      media?.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pagehide", onPageHide);
    },
  };
}
