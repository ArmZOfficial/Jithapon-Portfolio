<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import SidePanel from '@/components/SidePanel.vue'
import ThemeSwitch from '@/components/ThemeSwitch.vue'
import PanelClose from '@/components/PanelClose.vue'
import { appState } from '@/stores/app'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { gsap } from '@/utils/gsap'

const toggleWrap = ref<HTMLElement | null>(null)
const switchWrap = ref<HTMLElement | null>(null)
const panelToggle = useTemplateRef<HTMLButtonElement>('panelToggle')
const sidePanel = useTemplateRef('sidePanel')
const showHeroControls = ref(!appState.panelOpen)
const ui = { get value() { return [toggleWrap.value, switchWrap.value].filter(Boolean) as HTMLElement[] } }
const phonePreview = computed(() => {
  const bounds = appState.phonePreview
  if (!appState.panelOpen || !bounds) return null
  const project = projects.find(({ slug }) => slug === bounds.slug)
  if (!project) return null
  return {
    project,
    style: { left: `${bounds.left}px`, top: `${bounds.top}px`, width: `${bounds.width}px`, height: `${bounds.height}px` },
  }
})

function openPhonePreview(event: MouseEvent) {
  const button = event.currentTarget
  const project = phonePreview.value?.project
  if (!project || !(button instanceof HTMLButtonElement)) return
  const index = project.media ? Math.max(project.images.indexOf(project.media), 0) : 0
  sidePanel.value?.openPreview(project, index, button)
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') appState.panelOpen = false
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (appState.phase === 'loading') gsap.set(ui.value, { autoAlpha: 0, y: -24 })
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

watch(
  () => appState.panelOpen,
  async (open, _, onCleanup) => {
    if (open) {
      showHeroControls.value = false
      sidePanel.value?.focus()
      return
    }

    let active = true
    onCleanup(() => {
      active = false
    })
    await sidePanel.value?.waitForSlide()
    if (!active) return

    showHeroControls.value = true
    await nextTick()
    if (active) panelToggle.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)

// UI chrome drops in once the loader has left
watch(
  () => appState.phase,
  (phase, prev) => {
    if (prev !== 'loading') return
    gsap.to(ui.value, {
      autoAlpha: 1,
      y: 0,
      duration: phase === 'ready' ? 0 : 0.6,
      delay: phase === 'ready' ? 0 : 0.7,
      ease: 'back.out(2)',
      stagger: 0.1,
    })
  },
)
</script>

<template>
  <main class="home" :class="{ 'is-hero': !appState.panelOpen }">
    <h1 class="sr-only">{{ profile.fullName }}</h1>
    <h2 class="sr-only">{{ profile.title }}</h2>

    <div v-show="showHeroControls && !appState.panelOpen" ref="toggleWrap" class="home__toggle-wrap">
      <button
        ref="panelToggle"
        class="home__toggle label"
        type="button"
        :aria-expanded="appState.panelOpen"
        aria-controls="side-panel"
        @click="appState.panelOpen = true"
      >
        who? + work
        <svg class="home__toggle-arrow" viewBox="0 0 20 14" aria-hidden="true">
          <path d="M2 7.5 Q9 6.5 17 7 M12 2.5 L17.5 7 L11.5 11.5" />
        </svg>
      </button>
    </div>

    <div v-show="showHeroControls && !appState.panelOpen" ref="switchWrap" class="home__switch">
      <ThemeSwitch />
    </div>

    <SidePanel ref="sidePanel" />
    <PanelClose />
    <button
      v-if="phonePreview"
      class="home__phone-preview"
      type="button"
      aria-haspopup="dialog"
      :aria-label="`View ${phonePreview.project.title} screenshots`"
      :style="phonePreview.style"
      @click="openPhonePreview"
    >
      <span aria-hidden="true">+</span>
    </button>
  </main>
</template>

<style scoped lang="scss">
.home {
  position: relative;
  height: 100%;

  // the hero has no scrolling — let touch drags go to the cord / draggables instead
  &.is-hero {
    touch-action: none;
  }
}

.home__toggle-wrap {
  position: fixed;
  top: 1.5rem;
  left: 1.5rem;
  z-index: 3;
}

.home__toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0.85rem;
  border: 3px solid var(--c-ink);
  border-radius: 999px;
  background: var(--c-bg);
  rotate: -2deg;
  transition:
    translate 0.2s ease,
    rotate 0.2s ease,
    background-color var(--ease-theme),
    border-color var(--ease-theme);

  &:hover {
    translate: 0 -2px;
    rotate: 2deg;
  }
}

.home__toggle-arrow {
  width: 1em;
  height: 0.7em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.home__switch {
  position: fixed;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 3;
}

.home__phone-preview {
  position: fixed;
  border: 0;
  border-radius: 16px;
  background: transparent;
  cursor: zoom-in;

  span {
    position: absolute;
    right: 0;
    bottom: 0;
    display: grid;
    width: 2rem;
    aspect-ratio: 1;
    place-items: center;
    border: 2px solid var(--c-ink);
    border-radius: 50%;
    color: var(--c-ink);
    background: var(--c-paper);
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1;
  }
}
</style>
