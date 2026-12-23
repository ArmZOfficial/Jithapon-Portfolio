<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import { appState, prefersReducedMotion } from '@/stores/app'
import { markerFontReady } from '@/utils/fonts'

const MIN_TIME = 900 // ms — long enough to read, short enough not to annoy
const NOTES = ['sharpening markers...', 'drawing my face...', 'finding the good pen...']

const root = ref<HTMLElement | null>(null)
const percent = ref(0)
const done = ref(false)
const note = NOTES[Math.floor(Math.random() * NOTES.length)]

const counter = { v: 0 }
const sync = () => (percent.value = Math.round(counter.v))
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
let alive = true
let creep: gsap.core.Tween | null = null
let timeline: gsap.core.Timeline | null = null

onBeforeUnmount(() => {
  alive = false
  creep?.kill()
  timeline?.kill()
})

onMounted(async () => {
  if (prefersReducedMotion) {
    await markerFontReady
    if (!alive) return
    appState.phase = 'ready'
    done.value = true
    return
  }

  // fake-but-honest progress: creep toward 85% until the real work (font) is done
  creep = gsap.to(counter, { v: 85, duration: 1.2, ease: 'power2.out', onUpdate: sync })
  await Promise.all([markerFontReady, wait(MIN_TIME)])
  creep.kill()
  if (!alive || !root.value) return

  timeline = gsap
    .timeline()
    .to(counter, { v: 100, duration: 0.35, ease: 'power1.inOut', onUpdate: sync })
    .to(root.value, { yPercent: -110, duration: 0.85, ease: 'power3.inOut' }, '+=0.15')
    .call(() => void (appState.phase = 'intro'), [], '-=0.4')
    .call(() => void (done.value = true))
})
</script>

<template>
  <div v-if="!done" ref="root" class="loader" role="status" aria-live="polite">
    <span class="sr-only">Loading portfolio</span>
    <p class="loader__count" aria-hidden="true">{{ percent }}<span class="loader__pct">%</span></p>
    <p class="loader__note label" aria-hidden="true">{{ note }}</p>
    <!-- hand-drawn wavy bottom edge -->
    <svg class="loader__edge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0,0 L0,24 C80,48 140,10 220,30 S380,52 460,26 S620,4 700,30 S860,54 940,28 S1100,6 1200,30 L1200,0 Z"
        class="loader__edge-fill"
      />
      <path
        d="M0,24 C80,48 140,10 220,30 S380,52 460,26 S620,4 700,30 S860,54 940,28 S1100,6 1200,30"
        class="loader__edge-line"
      />
    </svg>
  </div>
</template>

<style scoped lang="scss">
.loader {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: var(--c-bg);
  color: var(--c-ink);
  user-select: none;
}

.loader__count {
  font-family: var(--font-display);
  font-size: clamp(5rem, 16vw, 12rem);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.loader__pct {
  font-size: 0.4em;
  margin-left: 0.1em;
}

.loader__note {
  color: var(--c-muted);
}

.loader__edge {
  position: absolute;
  left: 0;
  bottom: -59px;
  width: 100%;
  height: 60px;
}

.loader__edge-fill {
  fill: var(--c-bg);
}

.loader__edge-line {
  fill: none;
  stroke: var(--c-ink);
  stroke-width: 6;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}
</style>
