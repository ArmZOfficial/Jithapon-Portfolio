<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useTemplateRef } from 'vue'
import type { Project } from '@/data/projects'
import { t } from '@/i18n'
import { gsap } from '@/utils/gsap'
import { appState, prefersReducedMotion } from '@/stores/app'

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const scrim = useTemplateRef<HTMLDivElement>('scrim')
const card = useTemplateRef<HTMLDivElement>('card')
const stage = useTemplateRef<HTMLDivElement>('stage')
const project = shallowRef<Project | null>(null)
const index = ref(0)
const imageFailed = ref(false)
const image = computed(() => project.value?.images[index.value])
const caption = computed(() => {
  const text = project.value?.imageCaptions?.[index.value]
  return text ? t(text) : ''
})
const count = computed(() => project.value?.images.length ?? 0)
let trigger: HTMLButtonElement | null = null
let timeline: gsap.core.Timeline | null = null
let closing = false
let swipeStartX = 0
let swipeStartY = 0

/** Where the card should fly from / back to: the thumbnail that opened it, relative to the card. */
function fromTrigger() {
  const c = card.value?.getBoundingClientRect()
  const t = trigger?.getBoundingClientRect()
  if (!c || !t || !t.width) return { x: 0, y: 80, scale: 0.6 }
  return {
    x: t.left + t.width / 2 - (c.left + c.width / 2),
    y: t.top + t.height / 2 - (c.top + c.height / 2),
    scale: Math.max(0.15, t.width / c.width),
  }
}

async function open(nextProject: Project, nextIndex: number, button: HTMLButtonElement) {
  if (!dialog.value || dialog.value.open || !nextProject.images[nextIndex]) return
  project.value = nextProject
  index.value = nextIndex
  imageFailed.value = false
  trigger = button
  closing = false
  await nextTick()
  dialog.value?.showModal()
  if (prefersReducedMotion || !card.value) return

  // the polaroid lifts off the page, flies to the middle and lands with a wobble
  const from = fromTrigger()
  timeline?.kill()
  timeline = gsap
    .timeline()
    .fromTo(scrim.value, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
    .fromTo(
      card.value,
      { x: from.x, y: from.y, scale: from.scale, rotation: -12, opacity: 0.4 },
      { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.85, ease: 'elastic.out(1, 0.7)', clearProps: 'transform' },
      0,
    )
    .from(
      card.value.querySelectorAll('[data-pop]'),
      { scale: 0, rotation: () => gsap.utils.random(-40, 40), duration: 0.5, ease: 'back.out(3)', stagger: 0.05 },
      0.25,
    )
}

/** Animated close: the card drops back onto the thumbnail, then the dialog really closes. */
function close() {
  if (!dialog.value?.open || closing) return
  if (prefersReducedMotion || !card.value) {
    dialog.value.close()
    return
  }
  closing = true
  const to = fromTrigger()
  timeline?.kill()
  timeline = gsap
    .timeline({ onComplete: () => dialog.value?.close() })
    .to(card.value, { rotation: 4, scale: 1.04, duration: 0.12, ease: 'power2.out' })
    .to(card.value, { x: to.x, y: to.y, scale: to.scale, rotation: -10, opacity: 0, duration: 0.4, ease: 'power3.in' })
    .to(scrim.value, { opacity: 0, duration: 0.3, ease: 'power2.in' }, '<0.1')
}

function onClose() {
  if (dialog.value?.open) return
  closing = false
  timeline?.kill()
  gsap.set([card.value, scrim.value], { clearProps: 'all' })
  trigger?.focus({ preventScroll: true })
  trigger = null
  project.value = null
}

async function step(direction: number) {
  if (count.value < 2) return
  index.value = (index.value + direction + count.value) % count.value
  imageFailed.value = false
  await nextTick()
  // next photo slides in from the side it came from, a little crooked
  const img = stage.value?.querySelector('img')
  if (!img || prefersReducedMotion) return
  gsap.fromTo(
    img,
    { xPercent: direction * 35, rotation: direction * 6, opacity: 0 },
    { xPercent: 0, rotation: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.6)', clearProps: 'transform' },
  )
}

function onTouchStart(e: TouchEvent) {
  if (e.touches.length !== 1) return
  swipeStartX = e.touches[0].clientX
  swipeStartY = e.touches[0].clientY
}

function onTouchEnd(e: TouchEvent) {
  if (count.value < 2 || e.changedTouches.length !== 1) return
  const dx = e.changedTouches[0].clientX - swipeStartX
  const dy = e.changedTouches[0].clientY - swipeStartY
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    step(dx < 0 ? 1 : -1)
  }
}

onBeforeUnmount(() => {
  timeline?.kill()
})

defineExpose({ open, close })
</script>

<template>
  <dialog
    ref="dialog"
    class="lightbox"
    :class="{ 'is-portrait': project?.orientation === 'portrait' }"
    aria-labelledby="lightbox-title"
    data-no-grab
    @close="onClose"
    @cancel.prevent="close"
    @keydown.esc.stop
    @keydown.left.exact.prevent="step(-1)"
    @keydown.right.exact.prevent="step(1)"
  >
    <div ref="scrim" class="lightbox__scrim" aria-hidden="true" @click="close" />

    <div v-if="project" ref="card" class="lightbox__card">
      <span class="lightbox__tape lightbox__tape--left" aria-hidden="true" />
      <span class="lightbox__tape lightbox__tape--right" aria-hidden="true" />

      <header class="lightbox__header">
        <h2 id="lightbox-title" class="lightbox__title title">{{ project.title }}</h2>
        <button
          class="lightbox__button"
          type="button"
          aria-label="Close screenshot viewer"
          autofocus
          data-pop
          @click="close"
        >
          <svg class="lightbox__icon" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 4 L16 16 M16 4 L4 16" />
          </svg>
        </button>
      </header>

      <div
        ref="stage"
        class="lightbox__stage"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <p v-if="imageFailed" role="status">This screenshot couldn't load.</p>
        <img
          v-else
          :key="image"
          :src="image"
          :alt="caption || `${project.title} screenshot ${index + 1}`"
          :lang="caption ? appState.lang : undefined"
          decoding="async"
          @error="imageFailed = true"
        />
      </div>

      <footer v-if="caption || count > 1" class="lightbox__footer">
        <p v-if="caption" class="lightbox__caption" :lang="appState.lang">{{ caption }}</p>
        <div v-if="count > 1" class="lightbox__controls">
          <button class="lightbox__button" type="button" aria-label="Previous screenshot" data-pop @click="step(-1)">
            <svg class="lightbox__icon" viewBox="0 0 20 14" aria-hidden="true">
              <path d="M18 7.5 Q11 6.5 3 7 M8 2.5 L2.5 7 L8.5 11.5" />
            </svg>
          </button>
          <p class="lightbox__count label" role="status">
            <span aria-hidden="true">{{ index + 1 }} / {{ count }}</span>
            <span class="sr-only">Screenshot {{ index + 1 }} of {{ count }}</span>
          </p>
          <button class="lightbox__button" type="button" aria-label="Next screenshot" data-pop @click="step(1)">
            <svg class="lightbox__icon" viewBox="0 0 20 14" aria-hidden="true">
              <path d="M2 7.5 Q9 6.5 17 7 M12 2.5 L17.5 7 L11.5 11.5" />
            </svg>
          </button>
        </div>
      </footer>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
// The dialog is a transparent full-screen layer; the scrim and the card inside it are what animate.
.lightbox {
  --gutter: clamp(0.75rem, 3vw, 2rem);
  --card-width: min(70rem, calc(100vw - 2 * var(--gutter)));
  --image-frame-height: calc(var(--card-width) * 0.6);

  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow: hidden;
  overscroll-behavior: contain;
  border: 0;
  color: var(--c-ink);
  background: transparent;

  &.is-portrait {
    --image-frame-height: calc(var(--card-width) * 1.2);
  }

  &[open] {
    display: grid;
    place-items: center;
  }

  &::backdrop {
    background: transparent;
  }
}

// ink wash with a halftone dot pattern, like a comic panel
.lightbox__scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle, rgb(0 0 0 / 30%) 1.2px, transparent 1.6px) 0 0 / 9px 9px,
    rgb(15 12 5 / 72%);
}

.lightbox__card {
  position: relative;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: var(--card-width);
  height: min(52rem, calc(100dvh - 2 * var(--gutter)), calc(var(--image-frame-height) + 10.5rem));
  padding: 0.75rem 0.85rem 0.6rem;
  border: 3px solid var(--c-ink);
  border-radius: var(--radius-sketch);
  background: var(--c-bg);
  box-shadow: 10px 12px 0 var(--c-ink);
}

.lightbox__tape {
  position: absolute;
  top: -0.9rem;
  z-index: 1;
  width: clamp(4rem, 12%, 8rem);
  height: 1.75rem;
  border: 1.5px solid color-mix(in srgb, var(--c-ink) 35%, transparent);
  background: color-mix(in srgb, var(--c-accent) 28%, transparent);
  pointer-events: none;

  &--left {
    left: 8%;
    rotate: -7deg;
  }

  &--right {
    right: 10%;
    rotate: 5deg;
  }
}

.lightbox__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.25rem 0.25rem 0.6rem;
}

.lightbox__title {
  font-size: clamp(1.2rem, 3vw, 1.9rem);
  overflow-wrap: anywhere;
  rotate: -1deg;
  background: linear-gradient(transparent 58%, color-mix(in srgb, var(--c-accent) 30%, transparent) 58% 92%, transparent 92%);
}

.lightbox__stage {
  display: grid;
  place-items: center;
  min-height: 0;
  overflow: hidden;
  border: 3px solid var(--c-ink);
  border-radius: 8px 5px 9px 4px;
  color: var(--c-ink);
  background:
    radial-gradient(circle, color-mix(in srgb, var(--c-ink) 14%, transparent) 1px, transparent 1.5px) 0 0 / 14px 14px,
    color-mix(in srgb, var(--c-ink) 5%, var(--c-bg));

  img {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    min-height: 0;
    object-fit: contain;
  }

  p {
    padding: 1rem;
    text-align: center;
  }
}

.lightbox__footer {
  display: grid;
  gap: 0.45rem;
  justify-items: center;
  padding: 0.6rem 0.25rem 0.1rem;
}

.lightbox__caption {
  max-width: 56ch;
  color: var(--c-muted);
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
}

.lightbox__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
}

.lightbox__count {
  min-width: 4ch;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.lightbox__button {
  flex: none;
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 3px solid var(--c-ink);
  border-radius: 50% 44% 52% 46% / 46% 52% 44% 50%;
  background: var(--c-bg);
  box-shadow: 3px 3px 0 var(--c-ink);
  font-family: var(--font-display);
  font-size: 1.3rem;
  line-height: 1;
  transition:
    translate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    rotate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease,
    background-color 0.2s ease;

  &:active {
    translate: 2px 2px;
    box-shadow: 1px 1px 0 var(--c-ink);
  }

  @media (hover: hover) {
    &:hover {
      rotate: -8deg;
      background: color-mix(in srgb, var(--c-accent) 25%, var(--c-bg));
    }
  }
}
.lightbox__icon {
  width: 1.15rem;
  height: 1.15rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
