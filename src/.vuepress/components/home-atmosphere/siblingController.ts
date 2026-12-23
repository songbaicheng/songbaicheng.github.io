import {
  createParticleScroll,
  supportsHtmlInCanvas as supportsPsNative,
  type ParticleScrollInstance,
  type ParticleScrollOptions,
} from "./vendor/ParticleScroll/ParticleScrollVanilla";
import {
  createGlyphRain,
  supportsHtmlInCanvas as supportsGlyphNative,
  type GlyphRainInstance,
  type GlyphRainOptions,
} from "./vendor/GlyphRain/GlyphRainVanilla";

// Official ParticleScroll options from DavidHDev/canvas-ui.
// Documented overrides vs upstream defaults (point: 0.68, band: 420, spread: 220):
//   - point: 0.86, band: 130, spread: 110 confine the sand transition strictly to
//     the lower hero ocean seam so the island, logo, and title never dissolve at
//     rest or on shorter laptop viewports (e.g. 1366x660 / 1280x720).
export const PS_OPTIONS: Required<ParticleScrollOptions> = {
  point: 0.86,
  band: 130,
  density: 2,
  size: 1.25,
  spread: 110,
  gravity: 0.35,
  drift: 0.7,
  swirl: 60,
  stagger: 0.7,
  fade: 0.85,
  settle: 1.2,
  smoothing: 0.6,
};

// Exact upstream GlyphRain demo parameters (0 overrides — official dim: 0.5 preserved verbatim).
export const ORIGINAL_GLYPH_OPTIONS: GlyphRainOptions = {
  cell: 15,
  speed: 0.2,
  speedVariance: 0.5,
  density: 0.15,
  trail: 0.65,
  glow: 1.75,
  mutate: 0,
  flicker: 0,
  layers: 2,
  dim: 0.5,
  light: 2.8,
  lightRadius: 240,
  lightHeight: 172,
  relief: 0.05,
  stir: 0.7,
  stirRadius: 260,
  settle: 0.9,
  color: [0.267, 0.455, 1],
  headColor: [0.169, 0.416, 1],
};

export type AtmosphereMode = "light" | "dark";

export interface HomeAtmosphereAssets {
  sharksScriptUrl: string;
  oceanLightUrl: string;
  oceanDarkUrl: string;
}

interface AsciiSharksInstance {
  root?: ShadowRoot | null;
  update?: (opts: Record<string, unknown>) => void;
  destroy: () => void;
}

type MountAsciiSharksFn = (
  target: HTMLElement,
  options?: Record<string, unknown>,
) => AsciiSharksInstance;

type PaintableCanvas = HTMLCanvasElement & {
  onpaint?: (() => void) | null;
  requestPaint?: () => void;
};

export interface HomeAtmosphereState {
  effectiveTheme: AtmosphereMode;
  dataTheme: string | null;
  activeMode: AtmosphereMode | null;
  switchCount: number;
  windowScrollY: number;
  glyphNestedInsidePs: boolean;
  psNestedInsideGlyph: boolean;
  fgAboveEffects: boolean;
  psNative: boolean;
  psMounted: boolean;
  psScrollTop: number;
  psScrollHeight: number;
  psClientHeight: number;
  psContentBg: string | null;
  psHostVisibility: string;
  psOutputDisplay: string;
  belowBg: string;
  sharksActive: boolean;
  sharksBlendMode: string;
  sharksDraws: string | null;
  sharksSplashes: string | null;
  sharksPointer: string | null;
  glyphActive: boolean;
  glyphNative: boolean;
  glyphHasContentMode: "native-html-in-canvas" | "rain-only-no-capture";
  glyphOutputDisplay: string;
  glyphContentBg: string;
  docScrollH: number;
}

export interface HomeAtmosphereController {
  getState: () => HomeAtmosphereState;
  repaintAll: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    __mountAsciiSharks?: MountAsciiSharksFn;
    __homeAtmosphere?: {
      getState: () => HomeAtmosphereState;
      repaintAll: () => void;
    };
  }
}

let sharksScriptPromise: Promise<MountAsciiSharksFn> | null = null;
const preloadedImages = new Set<string>();

function preloadImage(url: string, onReady?: () => void): void {
  if (typeof Image === "undefined") return;
  if (preloadedImages.has(url) && !onReady) return;
  preloadedImages.add(url);
  const img = new Image();
  img.decoding = "async";
  if (onReady) {
    img.addEventListener("load", onReady, { once: true });
  }
  img.src = url;
}

function supportsWebGL2(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2", {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
    });
    if (!gl || gl.isContextLost()) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function extractCssUrl(bg: string): string | null {
  const match = /url\((["']?)(.*?)\1\)/.exec(bg);
  return match && match[2] ? match[2] : null;
}

function ensureAsciiSharksLoaded(scriptUrl: string): Promise<MountAsciiSharksFn> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("AsciiSharks requires a browser environment"));
  }
  if (typeof window.__mountAsciiSharks === "function") {
    return Promise.resolve(window.__mountAsciiSharks);
  }
  if (sharksScriptPromise) return sharksScriptPromise;

  sharksScriptPromise = new Promise<MountAsciiSharksFn>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-home-atmosphere="ascii-sharks"]',
    );
    const finish = () => {
      if (typeof window.__mountAsciiSharks === "function") {
        resolve(window.__mountAsciiSharks);
      } else {
        sharksScriptPromise = null;
        reject(new Error("AsciiSharks runtime loaded without __mountAsciiSharks"));
      }
    };
    if (existing) {
      if (typeof window.__mountAsciiSharks === "function") {
        resolve(window.__mountAsciiSharks);
        return;
      }
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener(
        "error",
        () => {
          sharksScriptPromise = null;
          reject(new Error(`Failed to load ${scriptUrl}`));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.dataset.homeAtmosphere = "ascii-sharks";
    script.addEventListener("load", finish, { once: true });
    script.addEventListener(
      "error",
      () => {
        script.remove();
        sharksScriptPromise = null;
        reject(new Error(`Failed to load ${scriptUrl}`));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return sharksScriptPromise;
}

function effectiveTheme(): AtmosphereMode {
  const dt = document.documentElement.dataset.theme;
  if (dt === "dark") return "dark";
  if (dt === "light") return "light";
  if (document.documentElement.classList.contains("dark")) return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Theme reading base below the ocean-to-base fade (articles & footer)
function themeReadingBg(mode: AtmosphereMode): string {
  return mode === "dark" ? "rgb(27, 27, 31)" : "rgb(255, 255, 255)";
}

// Exact rendered bottom-row ocean RGB of background-optimized.webp / background-dark-optimized.webp
// after Theme Hope's .vp-blog-mask::after tint — keeps ParticleScroll sand dissolve & seam continuous.
function heroSeamOceanBg(mode: AtmosphereMode): string {
  return mode === "dark" ? "rgb(17, 43, 69)" : "rgb(57, 63, 82)";
}

function waitForHomeDom(
  signal: AbortSignal,
): Promise<{ page: HTMLElement; hero: HTMLElement; blogWrapper: HTMLElement } | null> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve(null);
      return;
    }
    let timerId = 0;
    const onAbort = () => {
      if (timerId) window.clearTimeout(timerId);
      resolve(null);
    };
    signal.addEventListener("abort", onAbort, { once: true });

    let attempts = 0;
    const check = () => {
      if (signal.aborted) {
        resolve(null);
        return;
      }
      const page = document.querySelector<HTMLElement>(".vp-page.vp-blog-home");
      const hero = document.querySelector<HTMLElement>(".vp-blog-hero");
      const blogWrapper = document.querySelector<HTMLElement>(".blog-page-wrapper");
      if (page && hero && blogWrapper && blogWrapper.children.length > 0) {
        signal.removeEventListener("abort", onAbort);
        resolve({ page, hero, blogWrapper });
        return;
      }
      attempts += 1;
      if (attempts > 150) {
        signal.removeEventListener("abort", onAbort);
        resolve(null);
        return;
      }
      timerId = window.setTimeout(check, 50);
    };
    check();
  });
}

function sleepAbortable(ms: number, signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve(false);
      return;
    }
    const timerId = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timerId);
      resolve(false);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

// Foreground cards, panels, and interactive controls shield clicks so only open-water clicks splash fish.
const INTERACTIVE_OR_PANEL_SELECTOR =
  "a, button, input, textarea, select, [role='button'], [data-motion-component='card-swap'], [data-motion-component='stacked-metadata'], .csw-card, .csw-pill, .csw-editorial, .csw-host, .sma-shell, .smd-trigger, .vp-blogger-info, .vp-blog-infos, .vp-pagination-nav, .vp-footer-wrapper";

function isForegroundCardOrControl(ev: MouseEvent): boolean {
  if (ev.target instanceof Element && ev.target.closest(INTERACTIVE_OR_PANEL_SELECTOR)) {
    return true;
  }
  const path = typeof ev.composedPath === "function" ? ev.composedPath() : [];
  for (const node of path) {
    if (node instanceof Element && node.matches(INTERACTIVE_OR_PANEL_SELECTOR)) {
      return true;
    }
  }
  return false;
}

export async function mountHomeAtmosphere(
  assets: HomeAtmosphereAssets,
  signal: AbortSignal,
): Promise<HomeAtmosphereController | null> {
  if (typeof window === "undefined" || typeof document === "undefined") return null;

  // Preload both ocean continuations immediately so theme sweeps never flash an unloaded image
  preloadImage(assets.oceanLightUrl);
  preloadImage(assets.oceanDarkUrl);

  const [dom, mountAsciiSharks] = await Promise.all([
    waitForHomeDom(signal),
    ensureAsciiSharksLoaded(assets.sharksScriptUrl),
  ]);
  if (!dom || signal.aborted) return null;

  // Allow initial DropTransition / CardSwap / StackedMetadata hydration to settle
  const settled = await sleepAbortable(450, signal);
  if (!settled || signal.aborted) return null;

  if (
    document.getElementById("below-hero-host") ||
    document.getElementById("ps-hero-host") ||
    !dom.page.isConnected ||
    !dom.hero.isConnected ||
    !dom.blogWrapper.isConnected
  ) {
    return null;
  }

  const { page, hero, blogWrapper } = dom;
  const navbar = document.querySelector<HTMLElement>(".vp-navbar");
  const navScreen = document.querySelector<HTMLElement>(".vp-nav-screen");
  const footer = document.querySelector<HTMLElement>(".vp-footer-wrapper");
  const arrow = hero.querySelector<HTMLElement>(".vp-hero-slide-down-button");

  // Save original inline styles & DOM anchors so teardown restores everything identically
  const origBodyBg = document.body.style.backgroundColor;
  const origNavbarZ = navbar ? navbar.style.zIndex : "";
  const origNavScreenZ = navScreen ? navScreen.style.zIndex : "";
  const origHeroHeight = hero.style.height;
  const origHeroMinHeight = hero.style.minHeight;
  const origFooterBg = footer ? footer.style.backgroundColor : "";

  const heroAnchor = document.createComment("ha-hero-anchor");
  const arrowAnchor = arrow ? document.createComment("ha-arrow-anchor") : null;
  const blogAnchor = document.createComment("ha-blog-anchor");
  const footerAnchor = footer ? document.createComment("ha-footer-anchor") : null;

  hero.parentNode?.insertBefore(heroAnchor, hero);
  if (arrow && arrowAnchor) arrow.parentNode?.insertBefore(arrowAnchor, arrow);
  blogWrapper.parentNode?.insertBefore(blogAnchor, blogWrapper);
  if (footer && footerAnchor) footer.parentNode?.insertBefore(footerAnchor, footer);

  if (navbar) navbar.style.zIndex = "120";
  if (navScreen) navScreen.style.zIndex = "119";
  page.dataset.homeAtmosphere = "active";

  const psNative = supportsPsNative();
  const glyphNative = supportsGlyphNative();
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const timers = new Set<number>();
  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
  };

  let destroyed = false;

  // =========================================================================
  // 1) SIBLING HERO HOST: ParticleScroll wraps ONLY .vp-blog-hero
  //    Static hero remains strictly independent of JS/Canvas/WebGL2:
  //    - Never hijacks .vp-blog-hero unless html-in-canvas AND WebGL2 are live
  //      and prefers-reduced-motion is not active.
  //    - Atomically restores native .vp-blog-hero on init failure,
  //      webglcontextlost, missing paint watchdog, or live reduced-motion toggle.
  // =========================================================================
  let psActive = false;
  let psHost: HTMLDivElement | null = null;
  let psSource: PaintableCanvas | null = null;
  let psContent: HTMLDivElement | null = null;
  let psOutput: HTMLCanvasElement | null = null;
  let psInstance: ParticleScrollInstance | null = null;
  let psSpacer: HTMLDivElement | null = null;
  let psArrowDock: HTMLDivElement | null = null;
  let psPaintCount = 0;
  let psWatchdogArmed = false;
  let psHidden = false;
  const psCleanupFns: Array<() => void> = [];

  const getHeroH = () => Math.max(window.innerHeight, 480);

  const onArrowClick = (ev: MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();
    window.scrollTo({ top: getHeroH(), behavior: "smooth" });
  };

  const belowHost = document.createElement("div");
  belowHost.id = "below-hero-host";

  function teardownParticleScroll(): void {
    const hadPs =
      psActive || Boolean(psHost) || Boolean(psInstance) || Boolean(psArrowDock);
    psActive = false;
    psHidden = false;
    psWatchdogArmed = false;

    while (psCleanupFns.length > 0) {
      const fn = psCleanupFns.pop();
      try {
        fn?.();
      } catch {}
    }

    if (psInstance) {
      try {
        psInstance.destroy();
      } catch {}
      psInstance = null;
    }

    if (psSource) {
      psSource.onpaint = null;
      psSource.removeAttribute("content");
      psSource.removeAttribute("layoutsubtree");
      psSource.width = 0;
      psSource.height = 0;
    }
    if (psOutput) {
      psOutput.width = 0;
      psOutput.height = 0;
    }
    if (psContent) {
      psContent.removeAttribute("drawable");
    }

    if (arrow && psArrowDock) {
      arrow.removeEventListener("click", onArrowClick, { capture: true });
      if (arrowAnchor && arrowAnchor.parentNode) {
        arrowAnchor.parentNode.insertBefore(arrow, arrowAnchor);
      }
      psArrowDock.remove();
      psArrowDock = null;
    }

    if (hadPs) {
      hero.style.height = origHeroHeight;
      hero.style.minHeight = origHeroMinHeight;
      if (heroAnchor.parentNode && hero.parentNode !== heroAnchor.parentNode) {
        heroAnchor.parentNode.insertBefore(hero, heroAnchor);
      }
    }

    psHost?.remove();
    psHost = null;
    psSource = null;
    psContent = null;
    psSpacer = null;

    if (psOutput && psOutput.isConnected) {
      psOutput.remove();
    }
    psOutput = null;

    belowHost.style.marginTop = "0px";
  }

  function repaintParticleHero(): void {
    if (destroyed || !psActive || !psSource) return;
    psSource.requestPaint?.();
    psInstance?.resize();
  }

  function armPsPaintWatchdog(): void {
    if (psWatchdogArmed || !psActive) return;
    psWatchdogArmed = true;
    scheduleTimeout(() => {
      if (
        !destroyed &&
        psActive &&
        psPaintCount === 0 &&
        !psHidden &&
        document.visibilityState !== "hidden"
      ) {
        teardownParticleScroll();
      }
    }, 1500);
  }

  const canMountPs = psNative && !prefersReducedMotion() && supportsWebGL2();

  if (canMountPs) {
    const initSeamBg = heroSeamOceanBg(effectiveTheme());
    psHost = document.createElement("div");
    psHost.id = "ps-hero-host";
    psHost.style.cssText = `position: fixed; top: 0; left: 0; right: 0; height: ${getHeroH()}px; z-index: 1; pointer-events: none; overflow: hidden; background-color: ${initSeamBg};`;

    psSource = document.createElement("canvas") as PaintableCanvas;
    psSource.id = "ps-source";
    psSource.setAttribute("layoutsubtree", "true");
    psSource.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%;";

    psContent = document.createElement("div");
    psContent.id = "ps-content";
    psContent.style.cssText =
      "position: relative; width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden; pointer-events: none;";

    psOutput = document.createElement("canvas");
    psOutput.id = "ps-output";
    psOutput.setAttribute("aria-hidden", "true");
    psOutput.style.cssText =
      "position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; display: block;";

    psSpacer = document.createElement("div");
    psSpacer.id = "ps-spacer";
    psSpacer.style.cssText = `width: 100%; height: ${getHeroH()}px; background: transparent; pointer-events: none;`;

    hero.style.height = `${getHeroH()}px`;
    hero.style.minHeight = `${getHeroH()}px`;

    page.insertBefore(psHost, heroAnchor);
    psSource.appendChild(psContent);
    psContent.appendChild(hero);
    psContent.appendChild(psSpacer);
    psHost.appendChild(psSource);
    psHost.appendChild(psOutput);

    psContent.style.backgroundColor = initSeamBg;
    try {
      psInstance = createParticleScroll(
        { source: psSource, content: psContent, output: psOutput },
        PS_OPTIONS,
      );
    } catch {
      psInstance = null;
    }

    if (psInstance) {
      psActive = true;
      const upstreamOnPaint = psSource.onpaint;
      psSource.onpaint = () => {
        psPaintCount += 1;
        upstreamOnPaint?.();
      };

      const onPsContextLost = () => {
        if (!destroyed && psActive) {
          teardownParticleScroll();
        }
      };
      psOutput.addEventListener("webglcontextlost", onPsContextLost, { once: true });
      const capturedOutput = psOutput;
      psCleanupFns.push(() => {
        capturedOutput.removeEventListener("webglcontextlost", onPsContextLost);
      });

      // Ensure slow cold-loaded hero images & CSS masks trigger a fresh canvas paint once decoded
      for (const img of hero.querySelectorAll<HTMLImageElement>("img")) {
        if (!img.complete || img.naturalWidth === 0) {
          const onImgLoad = () => repaintParticleHero();
          img.addEventListener("load", onImgLoad, { once: true });
          psCleanupFns.push(() => img.removeEventListener("load", onImgLoad));
        }
      }
      for (const mask of hero.querySelectorAll<HTMLElement>(".vp-blog-mask")) {
        const maskUrl = extractCssUrl(mask.style.backgroundImage || getComputedStyle(mask).backgroundImage);
        if (maskUrl) {
          preloadImage(maskUrl, () => repaintParticleHero());
        }
      }
    } else {
      // Atomic rollback: never leave .vp-blog-hero trapped inside an unrendered canvas!
      teardownParticleScroll();
    }
  }

  // =========================================================================
  // 2) SIBLING BELOW-HERO HOST:
  //    - Background visual stack (z-index: 0): continuous same-cover ocean
  //      continuation texture + light AsciiSharks (multiply) / dark GlyphRain
  //      (capturing ONLY the textured ocean surface, keeping official dim: 0.5).
  //    - Foreground readable content (z-index: 3): .blog-page-wrapper + footer
  //      strictly ABOVE both sharks and rain so text is never dimmed or crossed!
  // =========================================================================
  belowHost.style.cssText = `position: relative; z-index: 2; width: 100%; isolation: isolate; margin-top: ${psActive ? getHeroH() : 0}px; background-color: ${themeReadingBg(effectiveTheme())};`;
  belowHost.style.setProperty("--ha-hero-h", `${getHeroH()}px`);
  belowHost.style.setProperty("--ha-ocean-light-url", `url("${assets.oceanLightUrl}")`);
  belowHost.style.setProperty("--ha-ocean-dark-url", `url("${assets.oceanDarkUrl}")`);

  if (arrow && psActive) {
    psArrowDock = document.createElement("div");
    psArrowDock.id = "ps-hero-arrow-dock";
    psArrowDock.appendChild(arrow);
    belowHost.appendChild(psArrowDock);
    arrow.addEventListener("click", onArrowClick, { capture: true });
  }

  // 2a) Background visual stack (behind all foreground content)
  const bgStack = document.createElement("div");
  bgStack.id = "below-hero-bg-stack";
  bgStack.setAttribute("aria-hidden", "true");
  bgStack.style.cssText =
    "position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; overflow: hidden; isolation: isolate; pointer-events: none;";
  belowHost.appendChild(bgStack);

  const oceanBackdrop = document.createElement("div");
  oceanBackdrop.id = "ocean-backdrop-layer";
  oceanBackdrop.className = "ha-ocean-backdrop";
  bgStack.appendChild(oceanBackdrop);

  const sharksLayer = document.createElement("div");
  sharksLayer.id = "ascii-sharks-layer";
  sharksLayer.className = "ha-sharks-layer";
  sharksLayer.style.display = "none";
  bgStack.appendChild(sharksLayer);

  const glyphSource = document.createElement("canvas") as PaintableCanvas;
  glyphSource.id = "glyph-rain-source";
  glyphSource.style.cssText = "display: none;";
  bgStack.appendChild(glyphSource);

  const glyphContent = document.createElement("div");
  glyphContent.id = "glyph-rain-content";
  glyphContent.className = "ha-glyph-ocean-surface";
  glyphContent.style.display = "none";
  bgStack.appendChild(glyphContent);

  const glyphOutput = document.createElement("canvas");
  glyphOutput.id = "glyph-rain-output";
  glyphOutput.className = "ha-glyph-output";
  glyphOutput.setAttribute("aria-hidden", "true");
  glyphOutput.style.display = "none";
  bgStack.appendChild(glyphOutput);

  // 2b) Foreground readable content layer (strictly ABOVE both sharks & rain)
  const fgContent = document.createElement("div");
  fgContent.id = "home-fg-content";
  fgContent.style.cssText = "position: relative; z-index: 3; width: 100%;";

  blogAnchor.parentNode?.insertBefore(belowHost, blogAnchor);
  fgContent.appendChild(blogWrapper);
  if (footer) fgContent.appendChild(footer);
  belowHost.appendChild(fgContent);

  let activeMode: AtmosphereMode | null = null;
  let glyphInstance: GlyphRainInstance | null = null;
  let sharksInstance: AsciiSharksInstance | null = null;
  let switchCount = 0;

  function measureBelowH(): number {
    return Math.max(Math.round(fgContent.scrollHeight), 600);
  }

  function syncThemeColors(mode: AtmosphereMode): void {
    if (destroyed) return;
    const readBg = themeReadingBg(mode);
    const seamBg = heroSeamOceanBg(mode);

    document.body.style.backgroundColor = readBg;
    belowHost.style.backgroundColor = readBg;
    belowHost.dataset.oceanTheme = mode;
    oceanBackdrop.dataset.oceanTheme = mode;

    if (psHost) psHost.style.backgroundColor = seamBg;
    if (psContent) psContent.style.backgroundColor = seamBg;

    if (activeMode === "dark" && glyphInstance) {
      glyphContent.style.backgroundColor = themeReadingBg("dark");
      glyphSource.requestPaint?.();
    } else {
      glyphContent.style.backgroundColor = "transparent";
    }

    if (psSource) {
      psSource.requestPaint?.();
      psInstance?.resize();
    }
  }

  function syncSizes(): void {
    if (destroyed) return;
    const heroH = getHeroH();
    belowHost.style.setProperty("--ha-hero-h", `${heroH}px`);

    if (psActive && psHost && psSpacer) {
      psHost.style.height = `${heroH}px`;
      hero.style.height = `${heroH}px`;
      hero.style.minHeight = `${heroH}px`;
      psSpacer.style.height = `${heroH}px`;
      belowHost.style.marginTop = `${heroH}px`;
      psInstance?.resize();
    } else {
      belowHost.style.marginTop = "0px";
    }

    const h = measureBelowH();
    bgStack.style.height = `${h}px`;

    if (activeMode === "dark" && glyphInstance) {
      glyphContent.style.height = `${h}px`;
      if (glyphNative) {
        glyphSource.style.height = `${h}px`;
      }
      glyphInstance.resize();
      glyphSource.requestPaint?.();
    } else if (activeMode === "light") {
      sharksLayer.style.height = `${h}px`;
      sharksInstance?.update?.({ height: h });
    }
  }

  const onGlyphContextLost = () => {
    if (!destroyed) destroyGlyph();
  };

  function destroyGlyph(): void {
    glyphOutput.removeEventListener("webglcontextlost", onGlyphContextLost);
    if (glyphInstance) {
      glyphInstance.destroy();
      glyphInstance = null;
    }
    glyphOutput.style.display = "none";
    glyphOutput.width = 0;
    glyphOutput.height = 0;
    glyphSource.style.display = "none";
    glyphSource.removeAttribute("content");
    glyphSource.removeAttribute("layoutsubtree");
    glyphSource.width = 0;
    glyphSource.height = 0;
    glyphContent.removeAttribute("drawable");
    glyphContent.style.display = "none";
    glyphContent.style.backgroundColor = "transparent";
    if (glyphContent.parentNode !== bgStack) {
      bgStack.insertBefore(glyphContent, glyphOutput);
    }
  }

  function destroySharks(): void {
    if (sharksInstance) {
      sharksInstance.destroy();
      sharksInstance = null;
    }
    sharksLayer.replaceChildren();
    sharksLayer.style.display = "none";
  }

  function mountSharksLight(): void {
    destroyGlyph();
    const h = measureBelowH();
    bgStack.style.height = `${h}px`;
    sharksLayer.style.display = "block";
    sharksLayer.style.height = `${h}px`;
    sharksInstance = mountAsciiSharks(sharksLayer, {
      theme: "light",
      showComposer: false,
      height: h,
    });
    activeMode = "light";
  }

  function mountGlyphDark(): void {
    destroySharks();
    const h = measureBelowH();
    bgStack.style.height = `${h}px`;
    activeMode = "dark";

    if (prefersReducedMotion() || !supportsWebGL2()) {
      destroyGlyph();
      return;
    }

    glyphContent.style.display = "block";
    glyphContent.style.height = `${h}px`;
    glyphContent.style.backgroundColor = themeReadingBg("dark");

    if (glyphNative) {
      glyphSource.setAttribute("layoutsubtree", "true");
      glyphSource.style.cssText = `position: absolute; inset: 0; display: block; width: 100%; height: ${h}px;`;
      glyphSource.appendChild(glyphContent);
    } else {
      glyphSource.style.display = "none";
      if (glyphContent.parentNode !== bgStack) {
        bgStack.insertBefore(glyphContent, glyphOutput);
      }
      glyphContent.style.display = "none";
    }

    glyphOutput.style.display = "block";
    try {
      glyphInstance = createGlyphRain(
        { source: glyphSource, content: glyphContent, output: glyphOutput },
        ORIGINAL_GLYPH_OPTIONS,
      );
    } catch {
      glyphInstance = null;
    }
    if (!glyphInstance) {
      destroyGlyph();
      return;
    }
    glyphOutput.addEventListener("webglcontextlost", onGlyphContextLost, { once: true });
    scheduleTimeout(() => glyphSource.requestPaint?.(), 120);
    scheduleTimeout(() => glyphSource.requestPaint?.(), 500);
  }

  function applyMode(nextMode: AtmosphereMode): void {
    if (destroyed) return;
    if (nextMode === activeMode) {
      syncThemeColors(nextMode);
      syncSizes();
      return;
    }
    switchCount += 1;
    if (nextMode === "dark") mountGlyphDark();
    else mountSharksLight();
    syncThemeColors(nextMode);
    belowHost.dataset.activeBg = activeMode ?? "";
    belowHost.dataset.switchCount = String(switchCount);
    // Repaint hero cover inside ParticleScroll as theme mask finishes swapping
    if (psSource) {
      scheduleTimeout(() => syncThemeColors(effectiveTheme()), 100);
      scheduleTimeout(() => syncThemeColors(effectiveTheme()), 400);
      scheduleTimeout(() => syncThemeColors(effectiveTheme()), 950);
    }
  }

  // Forward passive pointer events to whichever background effect is active
  const sharksCanvas = (): HTMLElement | null =>
    sharksInstance?.root?.querySelector<HTMLElement>(".ao-canvas") ?? null;

  const onBelowPointerMove = (ev: PointerEvent) => {
    if (ev.pointerType === "touch") return;
    if (activeMode === "light") {
      const c = sharksCanvas();
      if (!c) return;
      c.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: ev.clientX,
          clientY: ev.clientY,
          pointerType: ev.pointerType || "mouse",
          bubbles: false,
        }),
      );
    } else if (activeMode === "dark" && glyphInstance) {
      bgStack.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: ev.clientX,
          clientY: ev.clientY,
          pointerType: ev.pointerType || "mouse",
          bubbles: false,
        }),
      );
    }
  };

  const onBelowPointerLeave = () => {
    if (activeMode === "light") {
      sharksInstance?.root
        ?.querySelector(".ao-scene")
        ?.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false }));
    } else if (activeMode === "dark" && glyphInstance) {
      bgStack.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false }));
    }
  };

  const onBelowPointerDown = (ev: PointerEvent) => {
    if (activeMode === "dark" && glyphInstance && ev.pointerType !== "touch") {
      bgStack.dispatchEvent(
        new PointerEvent("pointerdown", {
          clientX: ev.clientX,
          clientY: ev.clientY,
          pointerType: ev.pointerType || "mouse",
          bubbles: false,
        }),
      );
    }
  };

  const onBelowClick = (ev: MouseEvent) => {
    if (activeMode !== "light") return;
    if (isForegroundCardOrControl(ev)) return;
    const c = sharksCanvas();
    if (!c) return;
    c.dispatchEvent(
      new MouseEvent("click", {
        clientX: ev.clientX,
        clientY: ev.clientY,
        bubbles: false,
      }),
    );
  };

  belowHost.addEventListener("pointermove", onBelowPointerMove, { passive: true });
  belowHost.addEventListener("pointerleave", onBelowPointerLeave, { passive: true });
  belowHost.addEventListener("pointerdown", onBelowPointerDown, { passive: true });
  belowHost.addEventListener("click", onBelowClick);

  // Sync window.scrollY -> sibling ParticleScroll hero container (1:1 lock)
  const syncScroll = () => {
    if (destroyed || !psActive || !psHost || !psContent) return;
    const heroH = getHeroH();
    const y = Math.max(0, window.scrollY);
    const hidden = y >= heroH + 40;
    const clamped = Math.min(y, heroH);
    if (Math.abs(psContent.scrollTop - clamped) > 0.5) {
      psContent.scrollTop = clamped;
      psContent.dispatchEvent(new Event("scroll"));
    }
    psHost.style.visibility = hidden ? "hidden" : "visible";
    if (psHidden && !hidden) {
      psSource?.requestPaint?.();
    }
    psHidden = hidden;
    if (!hidden && psPaintCount === 0 && !psWatchdogArmed && document.visibilityState !== "hidden") {
      armPsPaintWatchdog();
    }
  };

  const onReducedMotionChange = () => {
    if (destroyed) return;
    if (reducedMotionQuery.matches) {
      teardownParticleScroll();
      if (activeMode === "dark") destroyGlyph();
    }
  };
  reducedMotionQuery.addEventListener("change", onReducedMotionChange);

  const onWindowResize = () => {
    syncSizes();
    syncScroll();
  };

  window.addEventListener("scroll", syncScroll, { passive: true });
  window.addEventListener("resize", onWindowResize, { passive: true });

  applyMode(effectiveTheme());
  syncScroll();

  const onThemeMutation = () => applyMode(effectiveTheme());
  const mo = new MutationObserver(onThemeMutation);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "class"],
  });

  const colorSchemeMedia = window.matchMedia("(prefers-color-scheme: dark)");
  const onColorSchemeChange = () => applyMode(effectiveTheme());
  colorSchemeMedia.addEventListener("change", onColorSchemeChange);

  const ro = new ResizeObserver(() => syncSizes());
  ro.observe(fgContent);

  const getState = (): HomeAtmosphereState => {
    const sScene = sharksInstance?.root?.querySelector<HTMLElement>(".ao-scene") ?? null;
    return {
      effectiveTheme: effectiveTheme(),
      dataTheme: document.documentElement.dataset.theme || null,
      activeMode,
      switchCount,
      windowScrollY: Math.round(window.scrollY),
      glyphNestedInsidePs: Boolean(psSource && psSource.contains(glyphSource)),
      psNestedInsideGlyph: Boolean(glyphSource && glyphSource.contains(psSource)),
      fgAboveEffects:
        Number(getComputedStyle(fgContent).zIndex) > Number(getComputedStyle(bgStack).zIndex) &&
        !bgStack.contains(fgContent),
      psNative,
      psMounted: Boolean(psInstance),
      psScrollTop: psContent ? Math.round(psContent.scrollTop) : 0,
      psScrollHeight: psContent ? Math.round(psContent.scrollHeight) : 0,
      psClientHeight: psContent ? Math.round(psContent.clientHeight) : 0,
      psContentBg: psContent ? psContent.style.backgroundColor : null,
      psHostVisibility: psHost ? getComputedStyle(psHost).visibility : "none",
      psOutputDisplay: psOutput ? getComputedStyle(psOutput).display : "none",
      belowBg: getComputedStyle(belowHost).backgroundColor,
      sharksActive: Boolean(sharksInstance),
      sharksBlendMode: getComputedStyle(sharksLayer).mixBlendMode,
      sharksDraws: sScene ? sScene.dataset.draws ?? null : null,
      sharksSplashes: sScene ? sScene.dataset.splashes ?? null : null,
      sharksPointer: sScene ? sScene.dataset.pointer ?? null : null,
      glyphActive: Boolean(glyphInstance),
      glyphNative,
      glyphHasContentMode: glyphNative ? "native-html-in-canvas" : "rain-only-no-capture",
      glyphOutputDisplay: getComputedStyle(glyphOutput).display,
      glyphContentBg: glyphContent.style.backgroundColor,
      docScrollH: document.documentElement.scrollHeight,
    };
  };

  const repaintAll = () => {
    if (destroyed) return;
    syncThemeColors(effectiveTheme());
    syncSizes();
    syncScroll();
    if (activeMode === "dark") glyphSource.requestPaint?.();
  };

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;

    for (const id of timers) window.clearTimeout(id);
    timers.clear();

    mo.disconnect();
    ro.disconnect();
    colorSchemeMedia.removeEventListener("change", onColorSchemeChange);
    reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
    window.removeEventListener("scroll", syncScroll);
    window.removeEventListener("resize", onWindowResize);
    belowHost.removeEventListener("pointermove", onBelowPointerMove);
    belowHost.removeEventListener("pointerleave", onBelowPointerLeave);
    belowHost.removeEventListener("pointerdown", onBelowPointerDown);
    belowHost.removeEventListener("click", onBelowClick);

    teardownParticleScroll();
    destroySharks();
    destroyGlyph();
    activeMode = null;

    // Restore original DOM elements back to their exact saved anchor locations
    if (arrow && arrowAnchor && arrowAnchor.parentNode) {
      arrowAnchor.parentNode.insertBefore(arrow, arrowAnchor);
    }
    arrowAnchor?.remove();

    hero.style.height = origHeroHeight;
    hero.style.minHeight = origHeroMinHeight;
    if (heroAnchor.parentNode) {
      heroAnchor.parentNode.insertBefore(hero, heroAnchor);
    }
    heroAnchor.remove();

    if (blogAnchor.parentNode) {
      blogAnchor.parentNode.insertBefore(blogWrapper, blogAnchor);
    }
    blogAnchor.remove();

    if (footer) {
      footer.style.backgroundColor = origFooterBg;
      if (footerAnchor && footerAnchor.parentNode) {
        footerAnchor.parentNode.insertBefore(footer, footerAnchor);
      }
    }
    footerAnchor?.remove();

    // Remove all injected host nodes
    belowHost.remove();

    // Restore global / shell inline styles
    delete page.dataset.homeAtmosphere;
    document.body.style.backgroundColor = origBodyBg;
    if (navbar) navbar.style.zIndex = origNavbarZ;
    if (navScreen) navScreen.style.zIndex = origNavScreenZ;

    if (window.__homeAtmosphere) {
      delete window.__homeAtmosphere;
    }
  };

  window.__homeAtmosphere = { getState, repaintAll };

  return { getState, repaintAll, destroy };
}
