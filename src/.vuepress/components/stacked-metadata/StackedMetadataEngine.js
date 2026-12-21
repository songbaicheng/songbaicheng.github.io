// src/lib/motion-core/stacked-metadata.mjs (minimally adapted from ./official/StackedMetadataEngine.js)
// Preserves 100% of official METADATA_SPRING ({ mass: 1, stiffness: 175, damping: 20 }),
// advanceMetadataSpring analytic damped spring integrator, velocity-preserving interruptions,
// --sm-phase / --sm-shift / --sm-stack layout math, stacked pill cutout ring, and reduced-motion settle().
// See ./SOURCE.md for the exact minimal host-adaptation manifest and verbatim upstream notices.
import { createSurface } from "./motion-runtime";

// src/lib/motion-core/stacked-metadata-spring.mjs (VERBATIM from official)
var METADATA_SPRING = { mass: 1, stiffness: 175, damping: 20 };
var decay = METADATA_SPRING.damping / (2 * METADATA_SPRING.mass);
var frequency = Math.sqrt(METADATA_SPRING.stiffness / METADATA_SPRING.mass - decay * decay);
function advanceMetadataSpring(state, seconds) {
  const offset = state.value - state.target;
  const envelope = Math.exp(-decay * seconds);
  const cos = Math.cos(frequency * seconds), sin = Math.sin(frequency * seconds);
  const velocity = state.velocity;
  state.value = state.target + envelope * (offset * cos + (velocity + decay * offset) / frequency * sin);
  state.velocity = envelope * (velocity * cos - (decay * velocity + METADATA_SPRING.stiffness * offset) / frequency * sin);
  if (Math.abs(state.value - state.target) < 1e-4 && Math.abs(state.velocity) < 1e-3) {
    state.value = state.target;
    state.velocity = 0;
  }
}

function serializeItemsKey(items) {
  if (!Array.isArray(items)) return "";
  return items.map((item) => {
    const pills = Array.isArray(item.pills)
      ? item.pills.map((p) => `${p.kind}:${p.label}`).join(",")
      : "";
    return `${item.path ?? ""}|${item.title ?? ""}|${item.sticky ? 1 : 0}|${item.isEncrypted ? 1 : 0}|${pills}`;
  }).join("\n");
}

function createStackedMetadata(target, initial, css, markup, icons) {
  const scope = createSurface(target, { css, markup, width: 780, height: 0, responsive: true }, initial);
  const { root, on } = scope, scene = root.querySelector(".sm-scene"), list = root.querySelector(".sm-rows");
  const headingEl = root.querySelector(".sm-heading"), headingTextEl = root.querySelector(".sm-heading-text");
  const owner = target.ownerDocument, browser = owner.defaultView, media = browser.matchMedia("(prefers-reduced-motion: reduce)");
  let options = { heading: "", theme: "light", expanded: -1, ...initial };
  let rows = [], hovered = -1, focused = -1, pinned = -1, dead = false;
  let frame = 0, lastTime = null, visible = true;
  let lastItemsKey = "";
  const reduced = () => options.reducedMotion ?? media.matches;
  const current = () => focused >= 0 ? focused : hovered >= 0 ? hovered : pinned;
  const moving = () => rows.some((row) => row.spring.value !== row.spring.target || row.spring.velocity !== 0);

  function draw(row) {
    const progress = row.spring.value;
    row.node.style.setProperty("--sm-phase", String(progress));
    const stacked = Math.max(0, row.fullWidth - row.gaps * row.overlap * (1 - progress));
    row.node.style.setProperty("--sm-stack", `${stacked}px`);
  }
  function stop() {
    if (frame) browser.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = null;
    scene.dataset.running = "false";
  }
  function advance(now) {
    if (lastTime === null) return;
    const seconds = Math.max(0, (now - lastTime) / 1e3);
    lastTime = Math.max(now, lastTime);
    rows.forEach((row) => {
      advanceMetadataSpring(row.spring, seconds);
      draw(row);
    });
  }
  function wake() {
    if (dead || reduced() || !visible || owner.hidden || !moving()) {
      stop();
      return;
    }
    if (frame) return;
    lastTime ?? (lastTime = browser.performance.now());
    scene.dataset.running = "true";
    frame = browser.requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (dead || owner.hidden || !visible) {
      stop();
      return;
    }
    advance(now);
    wake();
  }
  function settle() {
    rows.forEach((row) => {
      row.spring.value = row.spring.target;
      row.spring.velocity = 0;
      draw(row);
    });
    stop();
  }
  function paint(notify = false) {
    if (lastTime !== null) advance(browser.performance.now());
    const active = current(), changed = scene.dataset.active !== String(active);
    scene.dataset.active = String(active);
    rows.forEach((row, index) => {
      const open = active === index && row.tagCount > 0;
      row.node.dataset.expanded = String(open);
      if (row.trigger) row.trigger.setAttribute("aria-expanded", String(open));
      row.spring.target = open ? 1 : 0;
    });
    if (reduced()) settle();
    else wake();
    if (changed && notify) options.onExpandChange?.(active);
  }
  function measure() {
    rows.forEach((row) => {
      const { node } = row;
      const tags = [...node.querySelectorAll(".sm-tag")];
      row.tagCount = tags.length;
      if (tags.length === 0) {
        row.fullWidth = 0;
        row.overlap = 0;
        row.gaps = 0;
        node.style.setProperty("--sm-full", "0px");
        draw(row);
        return;
      }
      const computed = browser.getComputedStyle(node);
      const gap = parseFloat(computed.getPropertyValue("--sm-gap")) || 6;
      const overlap = parseFloat(computed.getPropertyValue("--sm-overlap")) || 32;
      const widths = tags.map((tag) => tag.offsetWidth);
      const gaps = Math.max(0, tags.length - 1);
      row.fullWidth = widths.reduce((a, b) => a + b, 0) + gap * gaps;
      row.overlap = overlap;
      row.gaps = gaps;
      node.style.setProperty("--sm-full", `${row.fullWidth}px`);
      tags.forEach((tag, index) => {
        const right = widths.slice(index + 1).reduce((a, b) => a + b, 0) + gap * (gaps - index);
        tag.style.right = `${right}px`;
        tag.style.zIndex = String(index + 1);
        tag.style.setProperty("--sm-shift", `${(gaps - index) * overlap}px`);
      });
      draw(row);
    });
  }
  function buildRows() {
    stop();
    const data = Array.isArray(options.items) ? options.items : [];
    lastItemsKey = serializeItemsKey(data);
    scene.dataset.ready = "false";
    list.replaceChildren();
    rows = data.map((item, index) => {
      const node = owner.createElement("article");
      node.className = "sm-row";
      node.dataset.index = String(index);
      node.dataset.path = String(item.path ?? "");
      if (item.sticky) node.dataset.sticky = "true";

      const link = owner.createElement("a");
      link.className = "sm-title-link";
      link.href = String(item.href ?? item.path ?? "#");
      link.dataset.articlePath = String(item.path ?? "");

      if (item.sticky) {
        const pin = owner.createElement("span");
        pin.className = "sm-title-badge sm-sticky-badge";
        pin.setAttribute("aria-label", "置顶");
        pin.innerHTML = icons.pin;
        link.append(pin);
      }
      if (item.isEncrypted) {
        const lock = owner.createElement("span");
        lock.className = "sm-title-badge sm-lock-badge";
        lock.setAttribute("aria-label", "已加密");
        lock.innerHTML = icons.lock;
        link.append(lock);
      }
      const titleText = owner.createElement("span");
      titleText.className = "sm-title-text";
      titleText.textContent = String(item.title ?? "");
      link.append(titleText);
      node.append(link);

      const pills = Array.isArray(item.pills) ? item.pills.filter((p) => p && String(p.label ?? "").trim()) : [];
      let trigger = null;
      if (pills.length > 0) {
        const metaWrap = owner.createElement("div");
        metaWrap.className = "sm-meta-wrap";

        trigger = owner.createElement("button");
        trigger.type = "button";
        trigger.className = "sm-tags-trigger";
        trigger.dataset.index = String(index);
        trigger.setAttribute("aria-expanded", "false");
        const metaSummary = pills.map((p) => String(p.fullText ?? p.label)).join("、");
        trigger.setAttribute("aria-label", item.ariaLabel || `展开文章元数据：${metaSummary}`);

        const tagsEl = owner.createElement("span");
        tagsEl.className = "sm-tags";
        tagsEl.setAttribute("aria-hidden", "true");

        pills.forEach((pill, pillIdx) => {
          const tagEl = owner.createElement("span");
          const kind = pill.kind === "date" || pill.kind === "category" ? pill.kind : "tag";
          tagEl.className = `sm-tag sm-tag--${kind}`;
          tagEl.dataset.kind = kind;
          tagEl.style.zIndex = String(pillIdx + 1);
          const iconSvg = kind === "date" ? icons.calendar : kind === "category" ? icons.category : icons.tag;
          tagEl.innerHTML = `${iconSvg}<span></span>`;
          tagEl.querySelector("span").textContent = String(pill.label);
          if (pill.fullText) tagEl.title = String(pill.fullText);
          tagsEl.append(tagEl);
        });

        trigger.append(tagsEl);
        metaWrap.append(trigger);
        node.append(metaWrap);
      } else {
        node.dataset.noMeta = "true";
      }

      list.append(node);
      return {
        node,
        link,
        trigger,
        item,
        tagCount: pills.length,
        gaps: Math.max(0, pills.length - 1),
        fullWidth: 0,
        overlap: 0,
        spring: { value: 0, velocity: 0, target: 0 }
      };
    });
    hovered = focused = -1;
    pinned = Number.isInteger(options.expanded) && options.expanded >= 0 && options.expanded < rows.length ? options.expanded : -1;
    rows.forEach((row, index) => {
      const open = pinned === index && row.tagCount > 0;
      row.spring.value = row.spring.target = open ? 1 : 0;
    });
    measure();
    paint();
    scene.dataset.ready = "true";
  }
  function appearance() {
    scene.dataset.theme = options.theme === "dark" ? "dark" : "light";
    scene.dataset.reduced = String(reduced());
    const heading = String(options.heading ?? "").trim();
    if (heading) {
      headingEl.hidden = false;
      headingTextEl.textContent = heading;
    } else {
      headingEl.hidden = true;
    }
    if (reduced()) settle();
    else wake();
  }
  const rowFor = (event) => event.target.closest?.(".sm-row");
  const rowIndex = (event) => Number(rowFor(event)?.dataset.index ?? -1);

  on(list, "pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const row = rowFor(event);
    if (!row || row.contains(event.relatedTarget)) return;
    hovered = rowIndex(event);
    paint(true);
  });
  on(list, "pointerout", (event) => {
    if (event.pointerType === "touch") return;
    const row = rowFor(event);
    if (!row || row.contains(event.relatedTarget)) return;
    hovered = -1;
    paint(true);
  });
  on(list, "focusin", (event) => {
    const row = rowFor(event);
    if (!row) return;
    const targetEl = event.target;
    if (targetEl?.matches?.(":focus-visible")) {
      focused = rowIndex(event);
      paint(true);
    }
  });
  on(list, "focusout", (event) => {
    const row = rowFor(event);
    if (row && row.contains(event.relatedTarget)) return;
    focused = -1;
    paint(true);
  });
  on(list, "click", (event) => {
    const trigger = event.target.closest?.(".sm-tags-trigger");
    if (trigger) {
      event.preventDefault();
      event.stopPropagation();
      const index = Number(trigger.dataset.index ?? -1);
      if (index < 0) return;
      pinned = pinned === index ? -1 : index;
      if (event.detail) focused = -1;
      paint(true);
      return;
    }
    const link = event.target.closest?.(".sm-title-link");
    if (link) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const path = link.dataset.articlePath;
      if (path && typeof options.onNavigate === "function") {
        options.onNavigate(path, event);
      }
    }
  });
  on(list, "keydown", (event) => {
    const index = rowIndex(event);
    if (index < 0) return;
    const onTrigger = Boolean(event.target.closest?.(".sm-tags-trigger"));
    if (onTrigger) {
      let next;
      if (event.key === "ArrowDown") next = (index + 1) % rows.length;
      if (event.key === "ArrowUp") next = (index + rows.length - 1) % rows.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = rows.length - 1;
      if (next !== void 0) {
        event.preventDefault();
        const nextFocusTarget = rows[next]?.trigger ?? rows[next]?.link;
        nextFocusTarget?.focus();
        focused = next;
        paint(true);
        return;
      }
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      hovered = focused = pinned = -1;
      paint(true);
    }
  });
  on(media, "change", appearance);
  on(owner, "visibilitychange", () => {
    if (owner.hidden) {
      advance(browser.performance.now());
      stop();
    } else wake();
  });
  const visibility = new browser.IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
    else {
      advance(browser.performance.now());
      stop();
    }
  });
  visibility.observe(scope.element);
  const resize = new browser.ResizeObserver(measure);
  resize.observe(scene);
  appearance();
  buildRows();
  owner.fonts.ready.then(() => {
    if (!dead) measure();
  });
  scene.dataset.ready = "true";
  scope.ready();
  return {
    ...scope.controller,
    update(next) {
      if (dead) return;
      const nextItemsKey = "items" in next ? serializeItemsKey(next.items) : lastItemsKey;
      const itemsChanged = "items" in next && nextItemsKey !== lastItemsKey;
      options = { ...options, ...next };
      scope.controller.update(next);
      appearance();
      if (itemsChanged) buildRows();
      if ("expanded" in next && !itemsChanged) {
        hovered = focused = -1;
        pinned = Number.isInteger(next.expanded) && next.expanded >= 0 && next.expanded < rows.length ? next.expanded : -1;
        paint();
      }
      measure();
    },
    destroy() {
      if (dead) return;
      dead = true;
      stop();
      visibility.disconnect();
      resize.disconnect();
      scope.controller.destroy();
    }
  };
}

// src/lib/motion-core/stacked-metadata-entry.js
/*! Lucide icons, ISC: ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
function mountStackedMetadata(target, options = {}) {
  return createStackedMetadata(
    target,
    options,
    `
.sm-scene {
  --sm-bg: #ffffff;
  --sm-row-bg: #ffffff;
  --sm-row-hover: #f5f9f7;
  --sm-fg: #1c2430;
  --sm-fg-hover: #1f7a53;
  --sm-muted: #64748b;
  --sm-divider: rgba(15, 23, 42, 0.08);
  --sm-tag-bg: #eef2f6;
  --sm-tag-fg: #334155;
  --sm-tag-border: rgba(15, 23, 42, 0.08);
  --sm-cat-bg: #e7f6ee;
  --sm-cat-fg: #1b6d4a;
  --sm-cat-border: rgba(31, 122, 83, 0.18);
  --sm-date-bg: #f1f5f9;
  --sm-date-fg: #475569;
  --sm-date-border: rgba(15, 23, 42, 0.09);
  --sm-focus: #257a55;
  --sm-cutout: 3px;
  position: relative;
  display: block;
  width: 100%;
  min-height: 0;
  background: var(--sm-bg);
  color: var(--sm-fg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  container-type: inline-size;
  overflow: visible;
}
.sm-scene[data-theme="dark"] {
  --sm-bg: #1b1e24;
  --sm-row-bg: #1b1e24;
  --sm-row-hover: #22262f;
  --sm-fg: #e7ebf0;
  --sm-fg-hover: #6ee0ac;
  --sm-muted: #94a3b8;
  --sm-divider: rgba(255, 255, 255, 0.08);
  --sm-tag-bg: #2a303b;
  --sm-tag-fg: #cbd5e1;
  --sm-tag-border: rgba(255, 255, 255, 0.09);
  --sm-cat-bg: #1b342a;
  --sm-cat-fg: #7ce3b4;
  --sm-cat-border: rgba(110, 224, 172, 0.22);
  --sm-date-bg: #242933;
  --sm-date-fg: #a8b4c4;
  --sm-date-border: rgba(255, 255, 255, 0.1);
  --sm-focus: #6ee0ac;
}
.sm-list {
  width: 100%;
  padding: 0;
  margin: 0;
}
.sm-heading {
  height: 28px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--sm-muted);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  margin: 0 0 8px 0;
  padding: 0 12px;
}
.sm-heading svg {
  width: 15px;
  height: 15px;
  stroke-width: 2.4;
  flex: none;
}
.sm-rows {
  display: grid;
  gap: 0;
}
.sm-row {
  --sm-gap: 6px;
  --sm-overlap: 32px;
  --sm-full: 0px;
  --sm-stack: 0px;
  position: relative;
  display: block;
  width: 100%;
  height: 58px;
  padding: 0 14px;
  margin: 0;
  border-bottom: 1px solid var(--sm-divider);
  background: var(--sm-row-bg);
  text-align: left;
  font: inherit;
  color: inherit;
  transition: background-color 140ms ease;
}
.sm-row:last-child {
  border-bottom: 0;
}
.sm-row[data-expanded="true"],
.sm-row:hover {
  --sm-row-bg: var(--sm-row-hover);
  background: var(--sm-row-bg);
}
.sm-title-link {
  position: absolute;
  left: 14px;
  right: calc(var(--sm-stack) + 32px);
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--sm-fg);
  text-decoration: none;
  font-size: 15.5px;
  line-height: 1.45;
  font-weight: 500;
  letter-spacing: -0.01em;
  outline: none;
  border-radius: 6px;
  transition: color 140ms ease;
}
.sm-row[data-no-meta="true"] .sm-title-link {
  right: 14px;
}
.sm-title-link:hover {
  color: var(--sm-fg-hover);
}
.sm-title-link:focus-visible {
  color: var(--sm-fg-hover);
  outline: 2px solid var(--sm-focus);
  outline-offset: -4px;
}
.sm-title-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  color: var(--sm-fg-hover);
}
.sm-title-badge svg {
  width: 14px;
  height: 14px;
}
.sm-title-text {
  display: block;
  min-width: 0;
  flex: 1 1 auto;
  white-space: nowrap;
  overflow: hidden;
  mask-image: linear-gradient(90deg, #000 calc(100% - 20px), transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 20px), transparent 100%);
}
.sm-meta-wrap {
  position: absolute;
  top: 0;
  right: 14px;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  pointer-events: none;
}
.sm-tags-trigger {
  position: relative;
  display: block;
  width: max(var(--sm-stack), 44px);
  height: 36px;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  outline: none;
  border-radius: 999px;
  -webkit-tap-highlight-color: transparent;
}
.sm-tags-trigger:focus-visible {
  outline: 2px solid var(--sm-focus);
  outline-offset: 2px;
}
.sm-tags {
  position: absolute;
  inset: 0 0 0 auto;
  width: var(--sm-full);
  pointer-events: none;
}
.sm-tag {
  position: absolute;
  top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  width: max-content;
  max-width: 148px;
  box-sizing: border-box;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid var(--sm-tag-border);
  background: var(--sm-tag-bg);
  color: var(--sm-tag-fg);
  box-shadow: 0 0 0 var(--sm-cutout) var(--sm-row-bg);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  letter-spacing: 0;
  white-space: nowrap;
  transform: translateX(calc(var(--sm-shift, 0px) * (1 - var(--sm-phase, 0))));
  transition: none;
  overflow: hidden;
}
.sm-tag--category {
  background: var(--sm-cat-bg);
  color: var(--sm-cat-fg);
  border-color: var(--sm-cat-border);
}
.sm-tag--date {
  background: var(--sm-date-bg);
  color: var(--sm-date-fg);
  border-color: var(--sm-date-border);
  font-variant-numeric: tabular-nums;
}
.sm-tag span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sm-tag svg {
  width: 12.5px;
  height: 12.5px;
  flex: none;
  opacity: 0.78;
}
.sm-scene[data-reduced="true"] .sm-row,
.sm-scene[data-reduced="true"] .sm-title-link,
.sm-scene[data-reduced="true"] .sm-tag {
  transition: none;
}
.sm-scene:not([data-ready="true"]) .sm-tag,
.sm-scene:not([data-ready="true"]) .sm-title-link {
  transition: none;
}

@container (max-width: 580px) {
  .sm-row {
    --sm-gap: 5px;
    --sm-overlap: 24px;
    --sm-cutout: 2.5px;
    height: auto;
    padding: 13px 12px 11px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .sm-title-link {
    position: relative;
    left: auto;
    right: auto;
    top: auto;
    height: auto;
    width: 100%;
    align-items: flex-start;
    font-size: 15px;
    line-height: 1.48;
  }
  .sm-title-link:focus-visible {
    outline-offset: 2px;
  }
  .sm-title-badge {
    margin-top: 3px;
  }
  .sm-title-text {
    white-space: normal;
    overflow: visible;
    word-break: break-word;
    mask-image: none;
    -webkit-mask-image: none;
  }
  .sm-meta-wrap {
    position: relative;
    top: auto;
    right: auto;
    bottom: auto;
    width: 100%;
    min-height: 30px;
    justify-content: flex-end;
    pointer-events: auto;
  }
  .sm-tags-trigger {
    width: max(var(--sm-stack), 44px);
    max-width: 100%;
    height: 30px;
    margin-left: auto;
  }
  .sm-tag {
    top: 2px;
    height: 26px;
    font-size: 11.5px;
    line-height: 16px;
    padding: 0 8.5px;
    gap: 3.5px;
    max-width: 112px;
  }
  .sm-tag svg {
    width: 11.5px;
    height: 11.5px;
  }
}
`,
    '<section class="sm-scene" aria-label="最新文章列表"><div class="sm-list"><h2 class="sm-heading" hidden><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg><span class="sm-heading-text"></span></h2><div class="sm-rows"></div></div></section>',
    {
      calendar:
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar" aria-hidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>',
      category:
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-folder" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"></path></svg>',
      tag:
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-hash" aria-hidden="true"><line x1="4" x2="20" y1="9" y2="9"></line><line x1="4" x2="20" y1="15" y2="15"></line><line x1="10" x2="8" y1="3" y2="21"></line><line x1="16" x2="14" y1="3" y2="21"></line></svg>',
      pin:
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></svg>',
      lock:
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    },
  );
}
export {
  mountStackedMetadata
};
