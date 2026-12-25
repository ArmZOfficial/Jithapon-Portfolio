<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import AboutBlock from './AboutBlock.vue'
import LangSwitch from './LangSwitch.vue'
import ProjectItem from './ProjectItem.vue'
import ProjectLightbox from './ProjectLightbox.vue'
import StackBlock from './StackBlock.vue'
import ThemeSwitch from './ThemeSwitch.vue'
import { appState, prefersReducedMotion, type ProjectFilter } from '@/stores/app'
import { projects, type Project } from '@/data/projects'
import { t, type Localized } from '@/i18n'
import { gsap, splitChars, type SplitText } from '@/utils/gsap'
import { markerFontReady } from '@/utils/fonts'

const emit = defineEmits<{ jump: [slug: string] }>()

const root = ref<HTMLElement | null>(null)
const scroll = useTemplateRef<HTMLDivElement>('scroll')
const workSection = useTemplateRef<HTMLDivElement>('workSection')
const lightbox = useTemplateRef('lightbox')
let splits: SplitText[] = []
let timeline: gsap.core.Timeline | null = null
let scrollObserver: IntersectionObserver | null = null
let visibleSlugs = new Set<string>()
let alive = true

const internshipProjects = projects.filter((p) => p.category === 'internship')
const personalProjects = projects.filter((p) => p.category !== 'internship')

const filterOptions: { value: ProjectFilter; label: Localized; count: number; accent: 'all' | 'internship' | 'personal' }[] = [
  { value: 'all', label: { th: 'ทั้งหมด', en: 'All' }, count: projects.length, accent: 'all' },
  { value: 'internship', label: { th: 'ฝึกงาน · ICN', en: 'Internship · ICN' }, count: internshipProjects.length, accent: 'internship' },
  { value: 'personal', label: { th: 'งานส่วนตัว & งานทีม', en: 'Personal & team' }, count: personalProjects.length, accent: 'personal' },
]

const visibleProjects = computed(() => {
  if (appState.projectFilter === 'internship') return internshipProjects
  if (appState.projectFilter === 'personal') return personalProjects
  return projects
})

const projectGroups = computed(() => {
  const groups: {
    id: 'internship' | 'personal'
    kicker: string
    title: string
    subtitle: string
    items: Project[]
  }[] = []
  if (appState.projectFilter === 'all' || appState.projectFilter === 'internship') {
    groups.push({
      id: 'internship',
      kicker: 'Internship · ICN',
      title: t({ th: 'งานฝึกงานที่ IconnexWorld (บริษัท ICN)', en: 'Internship work at IconnexWorld (ICN)' }),
      subtitle: t({
        th: 'ระบบโปรดักชันจริงที่พัฒนาและส่งมอบให้ทีมใช้งานระหว่างฝึกงาน',
        en: 'Real production systems built and handed over to the team during my internship',
      }),
      items: internshipProjects,
    })
  }
  if (appState.projectFilter === 'all' || appState.projectFilter === 'personal') {
    groups.push({
      id: 'personal',
      kicker: 'Personal & Team',
      title: t({ th: 'งานส่วนตัวของอาร์ม & งานทีม', en: "Arm's personal & team work" }),
      subtitle: t({
        th: 'โปรเจกต์ที่สร้างเอง (รวมถึง CANDYCORE) โครงงานจบการศึกษาที่ทำกับเพื่อน และเว็บไซต์ของ UTWO ทีมที่อาร์มเป็น Mixer อยู่',
        en: 'Projects I built myself (including CANDYCORE), a final-year project with a friend, and the website of UTWO, the team I mix for',
      }),
      items: personalProjects,
    })
  }
  return groups
})

/** space left above a project after jumping to it, px */
const JUMP_GAP = 44

const projectNumber = (slug: string) => projects.findIndex((p) => p.slug === slug) + 1

async function setFilter(filter: ProjectFilter, scrollToWork = false) {
  appState.projectFilter = filter
  const first = visibleProjects.value[0]
  if (first && !visibleProjects.value.some((p) => p.slug === appState.activeProject)) {
    appState.activeProject = first.slug
  }
  if (scrollToWork) {
    await nextTick()
    workSection.value?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' })
  }
}

function setupScrollSpy() {
  scrollObserver?.disconnect()
  scrollObserver = null
  visibleSlugs = new Set()
  const scroller = scroll.value
  if (!scroller || !appState.panelOpen) return

  const items = [...scroller.querySelectorAll<HTMLElement>('[id^="project-"]')]
  if (!items.length) return

  scrollObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const slug = entry.target.id.replace(/^project-/, '')
        if (entry.isIntersecting) visibleSlugs.add(slug)
        else visibleSlugs.delete(slug)
      }
      if (appState.hoveredProject || !visibleSlugs.size) return
      const firstVisible = visibleProjects.value.find((p) => visibleSlugs.has(p.slug))
      if (firstVisible && appState.activeProject !== firstVisible.slug) {
        appState.activeProject = firstVisible.slug
      }
    },
    { root: scroller, rootMargin: '-12% 0px -55% 0px', threshold: 0 },
  )
  items.forEach((el) => scrollObserver?.observe(el))
}

onMounted(async () => {
  await markerFontReady
  if (!alive || !root.value) return
  splits = [...root.value.querySelectorAll<HTMLElement>('[data-split]')].map(splitChars)
})

onBeforeUnmount(() => {
  alive = false
  timeline?.kill()
  scrollObserver?.disconnect()
  splits.forEach((s) => s.revert())
})

/** Every time the panel opens: titles tumble in letter by letter, the rest slides up. */
function reveal() {
  if (prefersReducedMotion || !root.value) return
  const chars = splits.flatMap((s) => s.chars)
  const blocks = root.value.querySelectorAll('[data-reveal]')

  timeline?.kill()
  timeline = gsap
    .timeline({ delay: 0.12 })
    .fromTo(
      chars,
      { yPercent: 110, rotation: () => gsap.utils.random(-18, 18), opacity: 0 },
      { yPercent: 0, rotation: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.005 },
    )
    .fromTo(
      blocks,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out', stagger: 0.022 },
      0.06,
    )
}

async function jumpTo(slug: string, smooth = true) {
  // a link can point at a project the current filter hides
  if (!visibleProjects.value.some((p) => p.slug === slug)) {
    appState.projectFilter = 'all'
    await nextTick()
  }
  appState.activeProject = slug
  const target = root.value?.querySelector<HTMLElement>(`#project-${slug}`)
  if (!target || !scroll.value) return
  // offsetTop, not scrollIntoView: that one lands off target while the panel is still sliding in tilted
  scroll.value.scrollTo({
    top: target.offsetTop - scroll.value.offsetTop - JUMP_GAP,
    behavior: prefersReducedMotion || !smooth ? 'auto' : 'smooth',
  })
}

function selectJump(slug: string) {
  jumpTo(slug)
  emit('jump', slug)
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

defineExpose({ focus, jumpTo, openPreview, waitForSlide })

watch(
  () => appState.panelOpen,
  async (open) => {
    if (open) {
      reveal()
      await nextTick()
      setupScrollSpy()
    } else {
      scrollObserver?.disconnect()
      scrollObserver = null
      lightbox.value?.close()
    }
  },
)

watch(
  () => appState.projectFilter,
  async () => {
    if (!appState.panelOpen) return
    await nextTick()
    setupScrollSpy()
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
      <LangSwitch />
      <ThemeSwitch />
    </header>

    <div ref="scroll" class="side-panel__scroll" role="group" aria-label="Portfolio content" tabindex="0">
      <div class="side-panel__col side-panel__col--left">
        <AboutBlock @select-track="(filter) => setFilter(filter, true)" />
      </div>

      <div ref="workSection" class="side-panel__col side-panel__col--right">
        <div class="side-panel__heading">
          <h3 class="side-panel__title title" data-split>What I've made</h3>
          <span class="side-panel__count label" data-reveal>{{ visibleProjects.length }}</span>
        </div>

        <div class="side-panel__filters" role="group" aria-label="Filter projects by source" :lang="appState.lang" data-reveal>
          <button
            v-for="option in filterOptions"
            :key="option.value"
            type="button"
            class="side-panel__filter-btn"
            :class="[`is-${option.accent}`, { 'is-active': appState.projectFilter === option.value }]"
            :aria-pressed="appState.projectFilter === option.value"
            @click="setFilter(option.value)"
          >
            <span>{{ t(option.label) }}</span>
            <span class="side-panel__filter-count">{{ option.count }}</span>
          </button>
        </div>

        <nav class="side-panel__jump" aria-label="Jump to project" data-reveal>
          <button
            v-for="project in visibleProjects"
            :key="project.slug"
            type="button"
            class="side-panel__jump-btn"
            :class="{ 'is-active': appState.activeProject === project.slug }"
            @click="selectJump(project.slug)"
          >
            {{ project.title }}
          </button>
        </nav>

        <div class="side-panel__groups">
          <section v-for="group in projectGroups" :key="group.id" class="side-panel__group" :class="`is-${group.id}`">
            <header class="side-panel__group-head" :lang="appState.lang">
              <span class="side-panel__group-kicker label">{{ group.kicker }}</span>
              <h4 class="side-panel__group-title">{{ group.title }}</h4>
              <p class="side-panel__group-sub">{{ group.subtitle }}</p>
            </header>
            <ul class="side-panel__list">
              <ProjectItem
                v-for="project in group.items"
                :key="project.slug"
                :project="project"
                :index="projectNumber(project.slug)"
                @preview="openPreview"
              />
            </ul>
          </section>
        </div>
      </div>

      <StackBlock class="side-panel__stack" data-reveal />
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
  top: max(var(--gap), env(safe-area-inset-top));
  right: max(var(--gap), env(safe-area-inset-right));
  bottom: max(var(--gap), env(safe-area-inset-bottom));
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

    left: max(var(--gap), env(safe-area-inset-left));
    width: auto;
    box-shadow: none;
    rotate: 2deg;
    transition:
      translate 0.42s cubic-bezier(0.4, 0, 0.7, 0.2),
      rotate 0.42s cubic-bezier(0.4, 0, 0.7, 0.2),
      visibility 0s linear 0.42s,
      background-color var(--ease-theme),
      color var(--ease-theme);
  }

  @media (max-width: 480px) {
    --inline-padding: 1.1rem;
  }
}

.side-panel__bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  position: relative;
  z-index: 2;
  min-height: 3.75rem;
  padding: 0.5rem var(--inline-padding) 0.75rem;
  background: var(--c-bg);
  transition: background-color var(--ease-theme);

  &::after {
    content: '';
    position: absolute;
    inset: auto var(--inline-padding) 0;
    height: 10px;
    background: var(--c-ink);
    opacity: 0.28;
    -webkit-mask: var(--squiggle) repeat-x left center / 40px 10px;
    mask: var(--squiggle) repeat-x left center / 40px 10px;
  }

  @media (max-width: 360px) {
    gap: 0.25rem;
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

  @media (max-width: 360px) {
    padding-inline: 0.5rem;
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
  grid-template-columns: min(35%, 22.5rem) minmax(0, 1fr);
  align-items: start;
  align-content: start;
  gap: clamp(1.5rem, 2.8vw, 3rem);
  padding: 1.25rem var(--inline-padding) 4rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-padding-block: 1.5rem;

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

  // One of the two stack blocks shows: beside the work on wide screens, after it on narrow ones.
  @media (min-width: 1121px) {
    padding-bottom: 0;

    .side-panel__stack {
      display: none;
    }

    .side-panel__col--left {
      position: sticky;
      top: 0.5rem;
      align-self: start;
      max-height: calc(100dvh - 2 * var(--gap) - 3.75rem - 1.75rem);
      margin-inline-start: -0.25rem;
      padding: 0.25rem 0.55rem 1.25rem 0.25rem;
      overflow-y: auto;
      overscroll-behavior: contain;

      @media (forced-colors: none) {
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--c-muted) 65%, transparent) transparent;
      }
    }

    .side-panel__col--right {
      padding-bottom: 4rem;
    }
  }

  @media (max-width: 1120px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    padding-bottom: 3rem;

    .side-panel__col--left :deep(.about__stack-wrap) {
      display: none;
    }
  }
}

.side-panel__heading {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.side-panel__title {
  rotate: -1.5deg;
  width: fit-content;
  // marker highlight swiped behind the heading
  background: linear-gradient(transparent 58%, color-mix(in srgb, var(--c-accent) 30%, transparent) 58% 92%, transparent 92%);
}

.side-panel__count {
  display: inline-grid;
  min-width: 1.9rem;
  height: 1.9rem;
  padding: 0 0.4rem;
  place-items: center;
  border: 2.5px solid var(--c-ink);
  border-radius: 50% 45% 54% 46% / 46% 52% 44% 52%;
  background: color-mix(in srgb, var(--c-accent) 16%, var(--c-bg));
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.9rem;
  rotate: 4deg;
}

.side-panel__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.7rem;
}

.side-panel__filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.5rem;
  padding: 0.35rem 0.8rem;
  border: 2.5px solid var(--c-ink);
  border-radius: 12px 7px 14px 6px / 7px 13px 6px 11px;
  background: var(--c-bg);
  box-shadow: 2px 2px 0 var(--c-ink);
  color: var(--c-ink);
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.25;
  transition:
    translate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease,
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;

  &:hover,
  &:focus-visible {
    translate: 0 -2px;
    box-shadow: 3px 4px 0 var(--c-ink);
  }

  &.is-active {
    translate: 0 -1px;
    box-shadow: 3px 3px 0 var(--c-ink);

    &.is-all {
      background: var(--c-ink);
      color: var(--c-bg);
    }

    &.is-internship {
      border-color: var(--c-intern-border);
      background: var(--c-intern-bg);
      color: var(--c-intern-ink);
    }

    &.is-personal {
      background: color-mix(in srgb, var(--c-accent) 22%, var(--c-bg));
      color: var(--c-ink);
    }
  }

  @media (max-width: 900px), (pointer: coarse) {
    min-height: 2.75rem;
    padding: 0.45rem 0.85rem;
  }
}

.side-panel__filter-count {
  display: inline-grid;
  min-width: 1.35rem;
  height: 1.35rem;
  padding: 0 0.28rem;
  place-items: center;
  border: 1.5px solid currentColor;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1;
}

.side-panel__jump {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1.15rem;

  // small screens: one swipeable row, so the first project sits higher up
  @media (max-width: 900px) {
    flex-wrap: nowrap;
    margin: -0.5rem calc(-1 * var(--inline-padding)) 0.65rem;
    padding: 0.5rem var(--inline-padding);
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
}

.side-panel__jump-btn {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 2.25rem;
  padding: 0.3rem 0.72rem;
  border: 2px solid color-mix(in srgb, var(--c-ink) 55%, transparent);
  border-radius: 999px;
  background: transparent;
  color: var(--c-muted);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.3;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    translate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover,
  &:focus-visible,
  &.is-active {
    border-color: var(--c-ink);
    background: color-mix(in srgb, var(--c-accent) 16%, var(--c-bg));
    color: var(--c-ink);
    translate: 0 -1px;
  }

  @media (max-width: 900px), (pointer: coarse) {
    min-height: 2.75rem;
    padding: 0.45rem 0.85rem;
  }
}

.side-panel__groups {
  display: grid;
  gap: 2.25rem;
}

.side-panel__group {
  display: grid;
  gap: 0.25rem;
}

.side-panel__group-head {
  position: relative;
  display: grid;
  gap: 0.2rem;
  padding: 0.8rem 1rem;
  border: 2.5px solid var(--c-ink);
  border-radius: 14px 8px 16px 7px / 8px 15px 7px 13px;
  box-shadow: 4px 4px 0 var(--c-ink);
  background: color-mix(in srgb, var(--c-accent) 10%, var(--c-bg));

  .side-panel__group.is-internship & {
    border-color: var(--c-intern-border);
    background: var(--c-intern-bg);
    color: var(--c-intern-ink);
  }
}

.side-panel__group-kicker {
  font-size: 0.74rem;
  opacity: 0.8;
}

.side-panel__group-title {
  font-size: clamp(1rem, 1.5vw, 1.18rem);
  font-weight: 700;
  line-height: 1.35;
}

.side-panel__group-sub {
  font-size: 0.82rem;
  line-height: 1.48;
  color: var(--c-muted);

  .side-panel__group.is-internship & {
    color: color-mix(in srgb, var(--c-intern-ink) 84%, transparent);
  }
}

.side-panel__list {
  display: flex;
  flex-direction: column;
}
</style>
