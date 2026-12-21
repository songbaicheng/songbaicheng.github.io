<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountCardSwap, type CardSwapOptions } from "./CardSwapEngine.js";
import type { MotionController } from "./motion-runtime";
const props = defineProps<{ options?: CardSwapOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountCardSwap(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="card-swap" /></template>
