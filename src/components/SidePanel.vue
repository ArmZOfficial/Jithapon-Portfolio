<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import AboutBlock from './AboutBlock.vue'
import ProjectItem from './ProjectItem.vue'
import ProjectLightbox from './ProjectLightbox.vue'
import ThemeSwitch from './ThemeSwitch.vue'
import { appState, prefersReducedMotion } from '@/stores/app'
import { projects, type Project } from '@/data/projects'
import { gsap, splitChars, type SplitText } from '@/utils/gsap'
import { markerFontReady } from '@/utils/fonts'

const root = ref<HTMLElement | null>(null)
const scroll = useTemplateRef<HTMLDivElement>('scroll')
const lightbox = useTemplateRef('lightbox')
let splits: SplitText[] = []
let timeline: gsap.core.Timeline | null = null
let alive = true

onMounted(async () => {
  await markerFontReady
  if (!alive || !root.value) return
  splits = [...root.value.querySelectorAll<HTMLElement>('[data-split]')].map(splitChars)
})

onBeforeUnmount(() => {
  alive = false
  timeline?.kill()
  splits.forEach((s) => s.revert())
})

/** Every time the panel opens: titles tumble in letter by letter, the rest slides up. */
function reveal() {
  if (prefersReducedMotion || !root.value) return
  const chars = splits.flatMap((s) => s.chars)
  const blocks = root.value.querySelectorAll('[data-reveal]')

  timeline?.kill()
  timeline = gsap
    .timeline({ delay: 0.25 })
    .fromTo(
      chars,
      { yPercent: 120, rotation: () => gsap.utils.random(-25, 25), opacity: 0 },
      { yPercent: 0, rotation: 0, opacity: 1, duration: 0.55, ease: 'back.out(2)', stagger: 0.008 },
    )
    .fromTo(
      blocks,
      { y: 28, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.05 },
      0.1,
    )
}

function openPreview(project: Project, index: number, trigger: HTMLButtonElement) {
  lightbox.value?.open(project, index, trigger)
}

function focus() {
  scroll.value?.focus({ preventScroll: true })
}

async function waitForSlide() {
  while (root.value) {
    const slide = root.value.getAnimations().find((animation) =>
      'transitionProperty' in animation && animation.transitionProperty === 'translate' &&
      animation.playState !== 'finished',
    )
    if (!slide) return
    // A resize or reopening can replace the current transition.
    await slide.finished.catch(() => undefined)
  }
}

defineExpose({ focus, openPreview, waitForSlide })

watch(
  () => appState.panelOpen,
  (open) => {
    if (open) reveal()
    else lightbox.value?.close()
  },
)
</script>

<template>
  <aside
    id="side-panel"
    ref="root"
    class="side-panel"
    :class="{ 'is-open': appState.panelOpen }"
    :inert="!appState.panelOpen"
    aria-label="About and projects"
  >
    <header class="side-panel__bar">
      <button
        class="side-panel__close label"
        type="button"
        aria-label="Close the panel"
        aria-controls="side-panel"
        @click="appState.panelOpen = false"
      >
        <svg class="side-panel__close-arrow" viewBox="0 0 20 14" aria-hidden="true">
          <path d="M18 7.5 Q11 6.5 3 7 M8 2.5 L2.5 7 L8.5 11.5" />
        </svg>
        close
      </button>
      <ThemeSwitch />
    </header>

    <div ref="scroll" class="side-panel__scroll" role="group" aria-label="Portfolio content" tabindex="0">
      <div class="side-panel__col side-panel__col--left">
        <AboutBlock />
      </div>

      <div class="side-panel__col side-panel__col--right">
        <h3 class="side-panel__title title" data-split>What I've made</h3>
        <ul class="side-panel__list">
          <ProjectItem v-for="project in projects" :key="project.slug" :project="project" @preview="openPreview" />
        </ul>
      </div>
    </div>

    <ProjectLightbox ref="lightbox" />
  </aside>
</template>

<style scoped lang="scss">
.side-panel {
  // an inverted card: everything inside reads these instead of the page colors
  --c-bg: var(--c-card);
  --c-ink: var(--c-card-ink);
  --c-muted: var(--c-card-muted);
  --gap: 1rem;
  --inline-padding: clamp(1.5rem, 3.5vw, 3.5rem);
  --slide-duration: 0.7s;

  position: fixed;
  top: var(--gap);
  right: var(--gap);
  bottom: var(--gap);
  z-index: 2;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  // left edge sits at 25vw — keep in sync with PANEL in src/webgl/layout.ts
  width: calc(75vw - var(--gap));
  overflow: hidden;
  visibility: hidden;
  color: var(--c-ink);
  background: var(--c-bg);
  // a sheet of paper on the desk: thick ink outline, hand-cut corners, flat offset shadow
  border: 3px solid var(--c-card-ink);
  border-radius: var(--radius-sketch);
  box-shadow: -8px 8px 0 var(--c-card-ink);
  transform-origin: 100% 100%;
  translate: calc(100% + 2 * var(--gap) + 12px) 0;
  rotate: 6deg;
  // leaving: pulled away quickly
  transition:
    translate 0.55s cubic-bezier(0.55, 0, 0.75, 0.2),
    rotate 0.55s cubic-bezier(0.55, 0, 0.75, 0.2),
    visibility 0s linear 0.55s,
    background-color var(--ease-theme),
    color var(--ease-theme);

  &.is-open {
    visibility: visible;
    translate: 0 0;
    rotate: 0deg;
    // arriving: slides in after the hand and settles with a little overshoot + wobble
    transition:
      translate var(--slide-duration) cubic-bezier(0.2, 1.2, 0.35, 1),
      rotate calc(var(--slide-duration) + 0.2s) cubic-bezier(0.3, 1.9, 0.4, 1),
      visibility 0s linear 0s,
      background-color var(--ease-theme),
      color var(--ease-theme);
  }

  @media (prefers-reduced-motion: reduce) {
    --slide-duration: 0s;

    rotate: 0deg;
  }

  @media (max-width: 900px) {
    --gap: 0.5rem;
    --inline-padding: 1.5rem;

    width: calc(100vw - 2 * var(--gap));
    box-shadow: none;
  }
}

.side-panel__bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  position: relative;
  min-height: 3.75rem;
  padding: 0.5rem var(--inline-padding);

  &::after {
    content: '';
    position: absolute;
    inset: auto var(--inline-padding) -5px;
    height: 10px;
    background: var(--c-ink);
    opacity: 0.25;
    -webkit-mask: var(--squiggle) repeat-x left center / 40px 10px;
    mask: var(--squiggle) repeat-x left center / 40px 10px;
  }
}

.side-panel__close {
  display: none;
  min-height: 2.75rem;
  margin-inline-end: auto;
  padding: 0.25rem 0.75rem;
  border: 2px solid currentColor;
  border-radius: 999px;
  background: transparent;

  @media (max-width: 900px) {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
}

.side-panel__close-arrow {
  width: 1em;
  height: 0.7em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.side-panel__scroll {
  display: grid;
  grid-template-columns: min(30%, 19rem) minmax(0, 1fr);
  align-items: start;
  align-content: start;
  gap: clamp(1.5rem, 3vw, 3.5rem);
  padding: 1rem var(--inline-padding) 3rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-padding-block: 1rem;

  &:focus-visible {
    outline: 2px solid var(--c-muted);
    outline-offset: -2px;
  }

  @media (forced-colors: none) {
    scrollbar-width: thin;
    scrollbar-color: var(--c-muted) transparent;

    @supports selector(::-webkit-scrollbar) {
      // Let the thumb and track rules style the native scrollbar in Chromium and Safari.
      scrollbar-width: auto;
      scrollbar-color: auto;

      &::-webkit-scrollbar {
        width: 0.875rem;
      }

      &::-webkit-scrollbar-track {
        margin-block: 0.5rem 1rem;
        background: transparent;
      }

      &::-webkit-scrollbar-thumb {
        border: 0.1875rem solid transparent;
        border-radius: 999px;
        background: var(--c-muted) padding-box;
      }

      &::-webkit-scrollbar-thumb:hover,
      &::-webkit-scrollbar-thumb:active {
        background-color: var(--c-ink);
      }

      &::-webkit-scrollbar-button {
        display: none;
      }
    }
  }

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    padding-bottom: 2rem;
  }
}

.side-panel__title {
  margin-bottom: clamp(1rem, 2vw, 1.5rem);
  rotate: -1.5deg;
  width: fit-content;
  // marker highlight swiped behind the heading
  background: linear-gradient(transparent 58%, color-mix(in srgb, var(--c-accent) 30%, transparent) 58% 92%, transparent 92%);
}

.side-panel__list {
  display: flex;
  flex-direction: column;
}
</style>
