<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SidePanel from '@/components/SidePanel.vue'
import ThemeSwitch from '@/components/ThemeSwitch.vue'
import PanelClose from '@/components/PanelClose.vue'
import { appState, prefersReducedMotion } from '@/stores/app'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { gsap } from '@/utils/gsap'

const toggleWrap = ref<HTMLElement | null>(null)
const switchWrap = ref<HTMLElement | null>(null)
const panelToggle = useTemplateRef<HTMLButtonElement>('panelToggle')
const sidePanel = useTemplateRef('sidePanel')
const showHeroControls = ref(!appState.panelOpen)
const ui = { get value() { return [toggleWrap.value, switchWrap.value].filter(Boolean) as HTMLElement[] } }
let lastInputWasKeyboard = false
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
  lastInputWasKeyboard = true
  if (e.key === 'Escape' && !document.querySelector('dialog[open]')) appState.panelOpen = false
}

const onPointerDown = () => {
  lastInputWasKeyboard = false
}

onMounted(() => {
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('pointerdown', onPointerDown, true)
  if (appState.phase === 'loading') gsap.set(ui.value, { autoAlpha: 0, y: -24 })
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey, true)
  window.removeEventListener('pointerdown', onPointerDown, true)
  gsap.killTweensOf(ui.value)
})

watch(
  () => appState.panelOpen,
  async (open, _, onCleanup) => {
    let active = true
    onCleanup(() => {
      active = false
    })

    if (open) {
      gsap.killTweensOf(ui.value)
      if (prefersReducedMotion || !ui.value.length) {
        showHeroControls.value = false
      } else {
        gsap.to(ui.value, {
          autoAlpha: 0,
          y: -16,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            if (active && appState.panelOpen) showHeroControls.value = false
          },
        })
      }
      if (lastInputWasKeyboard) sidePanel.value?.focus()
      return
    }

    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    await sidePanel.value?.waitForSlide()
    if (!active) return

    showHeroControls.value = true
    await nextTick()
    if (!active) return

    gsap.killTweensOf(ui.value)
    if (prefersReducedMotion) {
      gsap.set(ui.value, { autoAlpha: 1, y: 0 })
    } else {
      gsap.fromTo(
        ui.value,
        { autoAlpha: 0, y: -18 },
        { autoAlpha: 1, y: 0, duration: 0.42, ease: 'back.out(1.7)', stagger: 0.06 },
      )
    }

    if (lastInputWasKeyboard) panelToggle.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)

// The open panel lives in the URL (/#work, or /work/<project slug>), so Back closes it and a project can be linked to.
const route = useRoute()
const router = useRouter()
const linkedSlug = computed(() => projects.find(({ slug }) => String(route.params.slug).toLowerCase() === slug)?.slug)
const isPanelUrl = computed(() => route.hash === '#work' || !!linkedSlug.value)

async function followUrl() {
  const wasOpen = appState.panelOpen
  appState.panelOpen = isPanelUrl.value
  if (!linkedSlug.value) return
  await nextTick()
  sidePanel.value?.jumpTo(linkedSlug.value, wasOpen)
}

watch(
  [() => route.path, () => route.hash],
  () => {
    if (appState.phase !== 'loading') followUrl()
  },
)

watch(
  () => appState.panelOpen,
  (open) => {
    if (open === isPanelUrl.value) return
    if (open) {
      router.push({ name: 'home', query: route.query, hash: '#work' })
      return
    }
    // opened from the hero: step back to it. Landed straight on a panel link: there is nothing of ours behind it.
    const back: unknown = window.history.state?.back
    if (typeof back === 'string' && /^\/(\?[^#]*)?$/.test(back)) router.back()
    else router.replace({ name: 'home', query: route.query })
  },
)

function showProjectInUrl(slug: string) {
  router.replace({ name: 'project', params: { slug }, query: route.query })
}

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
    if (isPanelUrl.value) followUrl()
  },
)
</script>

<template>
  <main class="home" :class="{ 'is-hero': !appState.panelOpen }">
    <h1 class="sr-only">{{ profile.fullName }}</h1>
    <h2 class="sr-only">{{ profile.title }}</h2>

    <div v-show="showHeroControls" ref="toggleWrap" class="home__toggle-wrap">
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

    <div v-show="showHeroControls" ref="switchWrap" class="home__switch">
      <ThemeSwitch />
    </div>

    <SidePanel ref="sidePanel" @jump="showProjectInUrl" />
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
  top: max(1.5rem, env(safe-area-inset-top));
  left: max(1.5rem, env(safe-area-inset-left));
  z-index: 3;

  @media (max-width: 600px), (max-height: 500px) {
    top: max(0.85rem, env(safe-area-inset-top));
    left: max(0.85rem, env(safe-area-inset-left));
  }
}

.home__toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.75rem;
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
  top: max(1.5rem, env(safe-area-inset-top));
  right: max(1.5rem, env(safe-area-inset-right));
  z-index: 3;

  @media (max-width: 600px), (max-height: 500px) {
    top: max(0.85rem, env(safe-area-inset-top));
    right: max(0.85rem, env(safe-area-inset-right));
  }
}

// the phone under this button is not drawn while the graphics are lost
:global(body:has(.webgl__fallback) .home__phone-preview) {
  display: none;
}

.home__phone-preview {
  position: fixed;
  z-index: 1;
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
