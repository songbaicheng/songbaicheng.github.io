// src/lib/motion-core/card-swap.mjs (minimally patched from official LeiBox CardSwapEngine.js)
// Preserves 100% of official card geometry (.csw-stack 360x350, .csw-stage 196x246,
// perspective 850px, 5px #fdfbf6 border, 15px radius, shadows, .csw-tag gradient),
// slot(index), rubberBand(delta), drag rotation, swap thresholds, and cubic-bezier(.22, .77, .23, 1).
// Minimal host adaptations vs verbatim upstream:
// 1. Relax `options.cards?.length === 4` to `options.cards?.length` for 7 projects (with cardsKey diff guard).
// 2. Cap visible stack depth at official 4 slots (`Math.min(index, 3)`) with smooth queue opacity for cards >= 4.
// 3. Emit `onActiveChange(index)` callback & `card-swap:change` event on front-card change.
// 4. Support `options.selectRequest` ({ index, nonce }) to rotate a chosen card to slot 0 using official `paint()`.
// 5. Expose `--csw-scene-bg` (defaults to official `#f4f4f4`, host sets `transparent` for frameless floating stage).
// 6. Accelerate card transition duration from 540ms to 320ms (opacity 320ms -> 200ms) while preserving cubic-bezier(.22, .77, .23, 1).
// 7. Strip 4 embedded base64 demo photos (~181KB) from runtime fallback.
import { createSurface } from "./motion-runtime";
var slot = (index) => `translate3d(${index * 34}px, ${-index * 26}px, ${-index * 70}px) skewY(6deg)`;
var rubberBand = (delta) => 160 * Math.tanh(delta / 160);

function serializeCardsKey(cards) {
  if (!Array.isArray(cards)) return "";
  return cards.map((c) => `${c?.title ?? ""}|${c?.src ?? ""}`).join("\n");
}

function createCardSwap(target, initial, css, defaults) {
  const scope = createSurface(target, {
    css,
    markup: '<div class="csw-scene"><div class="csw-stack" role="group" aria-label="Photo stack"><div class="csw-stage"></div></div></div>',
    width: 360,
    height: 350
  }, initial);
  const { root, on, setTimeout, clearTimeout, reduced } = scope;
  const stack = root.querySelector(".csw-stack");
  const stage = root.querySelector(".csw-stage");
  const doc = target.ownerDocument;
  const browser = doc.defaultView;
  const preference = browser.matchMedia("(prefers-reduced-motion: reduce)");
  let options = { auto: false, every: 4, ...initial };
  let order = [];
  let lastActive = -1;
  let lastCardsKey = "";
  let lastSelectNonce = initial?.selectRequest?.nonce ?? 0;
  let timer;
  let drag;
  let hovered = false;
  let visible = false;
  let destroyed = false;
  function notifyActive() {
    if (!order.length) return;
    const activeIndex = Number(order[0].dataset.cardIndex ?? 0);
    if (activeIndex !== lastActive) {
      lastActive = activeIndex;
      options.onActiveChange?.(activeIndex);
      scope.element.dispatchEvent(new browser.CustomEvent("card-swap:change", {
        detail: { index: activeIndex },
        bubbles: true
      }));
    }
  }
  function paint() {
    order.forEach((card, index) => {
      const depth = Math.min(index, 3);
      card.style.setProperty("--slot", slot(depth));
      card.style.zIndex = String(order.length - index);
      card.style.opacity = index < 4 ? "1" : "0";
      card.toggleAttribute("data-front", index === 0);
      card.tabIndex = index === 0 ? 0 : -1;
      card.setAttribute("aria-hidden", String(index !== 0));
    });
    notifyActive();
  }
  function cancelDrag() {
    if (!drag) return;
    const { card, pointerId } = drag;
    drag = void 0;
    card.removeAttribute("data-dragging");
    card.style.removeProperty("transform");
    if (card.hasPointerCapture(pointerId)) card.releasePointerCapture(pointerId);
  }
  function rebuild() {
    cancelDrag();
    lastActive = -1;
    const items = options.cards?.length ? options.cards : defaults;
    lastCardsKey = serializeCardsKey(items);
    order = items.map(({ title, src }, index) => {
      const button = doc.createElement("button");
      button.type = "button";
      button.className = "csw-card";
      button.dataset.cardIndex = String(index);
      button.setAttribute("aria-label", `${title} \xB7 Move to back`);
      const image = doc.createElement("img");
      image.className = "csw-photo";
      image.alt = "";
      image.draggable = false;
      image.src = src;
      const label = doc.createElement("span");
      label.className = "csw-tag";
      label.textContent = title;
      button.append(image, label);
      return button;
    });
    stage.replaceChildren(...order);
    paint();
  }
  function schedule() {
    clearTimeout(timer);
    timer = void 0;
    if (destroyed || order.length < 2 || !options.auto || reduced() || !visible || doc.hidden || hovered || drag || stack.contains(root.activeElement)) return;
    const seconds = Number.isFinite(options.every) ? Math.max(1.5, options.every) : 4;
    timer = setTimeout(swap, seconds * 1e3);
  }
  function swap() {
    if (order.length < 2) return;
    const front = order.shift();
    const restoreFocus = root.activeElement === front;
    order.push(front);
    paint();
    if (restoreFocus) order[0].focus({ preventScroll: true });
    schedule();
  }
  function selectCard(targetIndex) {
    if (order.length < 2) return;
    const pos = order.findIndex((c) => Number(c.dataset.cardIndex) === targetIndex);
    if (pos <= 0) return;
    cancelDrag();
    order = order.slice(pos).concat(order.slice(0, pos));
    paint();
    schedule();
  }
  on(stage, "pointerdown", (event) => {
    const card = order[0];
    if (!card || event.target !== card || event.button !== 0 || drag) return;
    const scale = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
    drag = { card, pointerId: event.pointerId, x: event.clientX, y: event.clientY, start: browser.performance.now(), scale };
    card.setPointerCapture(event.pointerId);
    card.setAttribute("data-dragging", "");
    schedule();
  });
  on(stage, "pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const x = rubberBand((event.clientX - drag.x) / drag.scale);
    const y = rubberBand((event.clientY - drag.y) / drag.scale);
    drag.card.style.transform = `${slot(0)} translate(${x}px, ${y}px) rotate(${x * 0.05}deg)`;
  });
  on(stage, "pointerup", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y) / drag.scale;
    const speed = distance / Math.max(1, browser.performance.now() - drag.start);
    cancelDrag();
    if (distance < 6 || distance > 70 || speed > 0.6 && distance > 24) swap();
    else schedule();
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    on(stage, type, (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      cancelDrag();
      schedule();
    });
  }
  on(stage, "click", (event) => {
    if (event.detail === 0 && event.target === order[0]) swap();
  });
  on(stack, "pointerenter", (event) => {
    if (event.pointerType !== "touch") {
      hovered = true;
      schedule();
    }
  });
  on(stack, "pointerleave", () => {
    hovered = false;
    schedule();
  });
  on(stack, "focusin", schedule);
  on(stack, "focusout", () => setTimeout(schedule, 0));
  on(preference, "change", schedule);
  on(doc, "visibilitychange", () => {
    if (doc.hidden) cancelDrag();
    schedule();
  });
  const observer = new scope.IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(scope.element);
  rebuild();
  return {
    ...scope.controller,
    update(next) {
      if (destroyed) return;
      const nextCards = next.cards ?? options.cards;
      const nextKey = serializeCardsKey(nextCards);
      const cardsChanged = "cards" in next && nextKey !== lastCardsKey;
      options = { ...options, ...next };
      scope.controller.update(next);
      if (cardsChanged) rebuild();
      if (next.selectRequest && next.selectRequest.nonce !== lastSelectNonce) {
        lastSelectNonce = next.selectRequest.nonce;
        selectCard(next.selectRequest.index);
      }
      schedule();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelDrag();
      scope.controller.destroy();
    }
  };
}

// src/lib/motion-core/card-swap-entry.js
function mountCardSwap(target, options = {}) {
  return createCardSwap(target, options, ".csw-scene {\n  display: grid;\n  min-height: var(--motion-height, 350px);\n  place-items: center;\n  background: var(--csw-scene-bg, #f4f4f4);\n  font-family: Inter, system-ui, sans-serif;\n}\n\n.csw-stack {\n  position: relative;\n  width: 360px;\n  height: 350px;\n}\n\n.csw-stage {\n  position: absolute;\n  top: 73px;\n  left: 31px;\n  width: 196px;\n  height: 246px;\n  perspective: 850px;\n  perspective-origin: 149px 102px;\n}\n\n.csw-card {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  overflow: hidden;\n  padding: 0;\n  border: 5px solid #fdfbf6;\n  border-radius: 15px;\n  background: #343a35;\n  color: white;\n  box-shadow: 0 2px 4px #211b161c, 0 9px 18px #211b1630;\n  text-align: left;\n  font: inherit;\n  transform: var(--slot);\n  transition: transform 320ms cubic-bezier(.22, .77, .23, 1), opacity 200ms ease;\n  pointer-events: none;\n  user-select: none;\n}\n\n.csw-card[data-front] {\n  pointer-events: auto;\n  touch-action: none;\n  cursor: grab;\n}\n\n.csw-card[data-dragging] {\n  transition: none;\n  cursor: grabbing;\n}\n\n.csw-card:focus-visible {\n  outline: 2px solid #225cfa;\n  outline-offset: 4px;\n}\n\n.csw-photo {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  pointer-events: none;\n}\n\n.csw-tag {\n  position: absolute;\n  inset: auto 0 0;\n  padding: 28px 12px 11px;\n  background: linear-gradient(transparent, #101711cc);\n  font-size: 14px;\n  font-weight: 650;\n  line-height: 1.25;\n  pointer-events: none;\n}\n", []);
}
export {
  mountCardSwap
};
