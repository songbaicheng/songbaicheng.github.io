<!--
  HomeAtmosphere — SSR-safe, route-aware VuePress root wrapper for the verified
  sibling ParticleScroll (hero) + light AsciiSharks / dark GlyphRain (below-hero)
  architecture. Activates strictly on `/` and restores original DOM/styles before
  Vue unmounts BlogHome on route leave.
  See `./home-atmosphere/SOURCE.md` for upstream licenses (MIT + Commons Clause v1.0
  vs MIT + OFL/ISC) and SHA-256 verification.
-->
<script lang="ts">
import { defineComponent, nextTick, onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute, useRouter, withBase } from "vuepress/client";
import type { HomeAtmosphereController } from "./home-atmosphere/siblingController";

function isHomePath(path: string): boolean {
  return path === "/" || path === "/index.html";
}

export default defineComponent({
  name: "HomeAtmosphere",
  setup() {
    const route = useRoute();
    const router = useRouter();

    let controller: HomeAtmosphereController | null = null;
    let activeAbort: AbortController | null = null;
    let mountGen = 0;
    let unmounted = false;
    let removeBeforeEach: (() => void) | null = null;
    let removeAfterEach: (() => void) | null = null;

    function teardown(): void {
      mountGen += 1;
      if (activeAbort) {
        activeAbort.abort();
        activeAbort = null;
      }
      if (controller) {
        controller.destroy();
        controller = null;
      }
    }

    async function ensureMounted(): Promise<void> {
      if (typeof window === "undefined" || unmounted) return;
      if (!isHomePath(route.path)) {
        teardown();
        return;
      }
      if (controller) return;

      const gen = ++mountGen;
      if (activeAbort) activeAbort.abort();
      const abort = new AbortController();
      activeAbort = abort;

      await nextTick();
      if (unmounted || gen !== mountGen || abort.signal.aborted || !isHomePath(route.path)) {
        return;
      }

      try {
        const { mountHomeAtmosphere } = await import("./home-atmosphere/siblingController");
        if (unmounted || gen !== mountGen || abort.signal.aborted || !isHomePath(route.path)) {
          return;
        }
        const mounted = await mountHomeAtmosphere(
          {
            sharksScriptUrl: withBase("/vendor/ascii-sharks-live.js"),
            oceanLightUrl: withBase("/assets/home-atmosphere/ocean-ext-light.webp"),
            oceanDarkUrl: withBase("/assets/home-atmosphere/ocean-ext-dark.webp"),
          },
          abort.signal,
        );
        if (!mounted) return;
        if (unmounted || gen !== mountGen || abort.signal.aborted || !isHomePath(route.path)) {
          mounted.destroy();
          return;
        }
        controller = mounted;
      } catch (err) {
        if (!abort.signal.aborted) {
          console.error("[home-atmosphere] mount failed:", err);
        }
      }
    }

    onMounted(() => {
      if (typeof window === "undefined") return;

      // Synchronously restore reparented DOM nodes BEFORE Vue unmounts BlogHome
      removeBeforeEach = router.beforeEach((to, from) => {
        if (isHomePath(from.path) && !isHomePath(to.path)) {
          teardown();
        }
      });

      removeAfterEach = router.afterEach((to) => {
        if (isHomePath(to.path)) {
          void ensureMounted();
        } else {
          teardown();
        }
      });

      void ensureMounted();
    });

    watch(
      () => route.path,
      (nextPath) => {
        if (typeof window === "undefined") return;
        if (isHomePath(nextPath)) {
          void ensureMounted();
        } else {
          teardown();
        }
      },
    );

    onBeforeUnmount(() => {
      unmounted = true;
      removeBeforeEach?.();
      removeBeforeEach = null;
      removeAfterEach?.();
      removeAfterEach = null;
      teardown();
    });

    // Deterministic empty comment VNode on both SSR and client (zero hydration mismatch)
    return () => null;
  },
});
</script>
