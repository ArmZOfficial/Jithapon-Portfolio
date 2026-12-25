<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Experience } from '@/webgl/Experience'
import { appState } from '@/stores/app'
import { profile } from '@/data/profile'

const canvas = ref<HTMLCanvasElement | null>(null)
const failed = ref(false)

onMounted(() => {
  if (!canvas.value) return
  try {
    Experience.init(canvas.value)
  } catch (err) {
    // no WebGL (old device, disabled GPU, blocked context) → plain text hero, site still works
    console.warn('[webgl] unavailable, using the plain fallback', err)
    failed.value = true
  }
})

// the mascot normally ends the intro; without it, end it ourselves
watch(
  () => appState.phase,
  (phase) => {
    if (failed.value && phase === 'intro') appState.phase = 'ready'
  },
)

onBeforeUnmount(() => {
  Experience.get()?.destroy()
})
</script>

<template>
  <div class="webgl">
    <canvas
      v-show="!failed"
      ref="canvas"
      class="webgl__canvas"
      aria-hidden="true"
      @webglcontextlost="failed = true"
      @webglcontextrestored="failed = false"
    />
    <div v-if="failed" class="webgl__fallback" aria-hidden="true">
      <p class="title">Hello, my name is {{ profile.name }}</p>
      <p>{{ profile.title }}</p>
      <p class="label">(my drawings need WebGL, the work is still all here)</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.webgl {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.webgl__canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.webgl__fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  height: 100%;
  padding: 2rem;
  text-align: center;

  .title {
    font-size: clamp(2.5rem, 8vw, 6rem);
  }

  .label {
    color: var(--c-muted);
  }
}
</style>
