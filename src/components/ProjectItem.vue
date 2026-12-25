<script setup lang="ts">
import { computed } from 'vue'
import CtaLink from './CtaLink.vue'
import TechIcon from './TechIcon.vue'
import { appState } from '@/stores/app'
import type { Project } from '@/data/projects'
import { t } from '@/i18n'

const props = defineProps<{ project: Project; index: number }>()
const numberLabel = computed(() => String(props.index).padStart(2, '0'))
/** "Node.js · OBS WebSocket · …" → one sticker each */
const stack = computed(() =>
  props.project.role
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean),
)
const actions = computed(() =>
  props.project.links?.length ? props.project.links : [{ label: props.project.cta, href: props.project.link }],
)
const emit = defineEmits<{
  preview: [project: Project, index: number, trigger: HTMLButtonElement]
}>()

function preview(index: number, event: MouseEvent) {
  const trigger = event.currentTarget
  if (trigger instanceof HTMLButtonElement) emit('preview', props.project, index, trigger)
}

// A tap also fires mouseenter and focusin, and would then hold the scroll tracking until the next tap.
const canHover = window.matchMedia('(hover: hover)').matches

// Keep the preview selected while the visitor moves from the project to the phone.
function selectProject() {
  if (canHover) appState.hoveredProject = props.project.slug
  appState.activeProject = props.project.slug
}

function leaveProject() {
  if (appState.hoveredProject === props.project.slug) appState.hoveredProject = null
}
</script>

<template>
  <li
    :id="`project-${project.slug}`"
    class="project"
    data-reveal
    @mouseenter="selectProject"
    @mouseleave="leaveProject"
    @focusin="selectProject"
    @focusout="leaveProject"
  >
    <div class="project__origin-row">
      <span class="project__num label" aria-hidden="true">{{ numberLabel }}</span>
      <span class="project__origin" :class="`is-${project.category}`" :lang="appState.lang">{{ t(project.originLabel) }}</span>
    </div>

    <div class="project__head">
      <h5 class="project__title title">{{ project.title }}</h5>
      <div class="project__actions">
        <CtaLink
          v-for="action in actions"
          :key="action.href"
          class="project__cta"
          :href="action.href"
          :label="action.label"
          :icon="action.label === 'Code' ? 'github' : action.label === 'Watch' ? 'play' : 'globe'"
        />
      </div>
    </div>
    <p class="project__meta">
      <span class="project__year label">{{ project.year }}</span>
      <span class="project__my-role">{{ project.myRole }}</span>
      <span v-if="project.period" class="project__period" :lang="appState.lang">· {{ t(project.period) }}</span>
    </p>
    <ul class="project__stack" aria-label="Built with">
      <li v-for="tool in stack" :key="tool" class="project__tag">
        <TechIcon :name="tool" class="project__tag-icon" />
        <span>{{ tool }}</span>
      </li>
    </ul>

    <p class="project__summary" :lang="appState.lang">{{ t(project.summary) }}</p>

    <ul class="project__highlights" :lang="appState.lang">
      <li v-for="(point, i) in project.highlights" :key="i">{{ t(point) }}</li>
    </ul>

    <details v-if="project.backend" class="project__backend" :lang="appState.lang">
      <summary class="project__backend-label">
        <svg class="project__backend-icon" viewBox="0 0 20 14" aria-hidden="true">
          <path d="M6.5 2.5 L2 7 L6.5 11.5 M13.5 2.5 L18 7 L13.5 11.5 M11.2 1.8 L8.8 12.2" />
        </svg>
        {{ t({ th: 'เบื้องหลังระบบ', en: 'Under the hood' }) }}
        <svg class="project__backend-chevron" viewBox="0 0 14 10" aria-hidden="true">
          <path d="M2 2.5 L7 7.5 L12 2.5" />
        </svg>
      </summary>
      <p>{{ t(project.backend) }}</p>
    </details>

    <div v-if="project.replays?.length" class="project__replays" :lang="appState.lang">
      <span class="project__replays-label">
        <TechIcon name="Facebook Live" class="project__replays-icon" />
        {{ t({ th: 'ชมไลฟ์ย้อนหลัง Facebook Live', en: 'Watch the Facebook Live replays' }) }}
        ({{ project.replays.length }} {{ t({ th: 'คลิป', en: 'clips' }) }})
      </span>
      <div class="project__replay-list">
        <a
          v-for="replay in project.replays"
          :key="replay.href"
          class="project__replay-link"
          :href="replay.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg class="project__replay-play" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 3 L13 8 L4.5 13 Z" />
          </svg>
          <span>{{ t(replay.label) }}</span>
        </a>
      </div>
    </div>

    <div v-if="project.images.length" class="project__shots" :class="`is-${project.orientation}`">
      <button
        v-for="(src, i) in project.images"
        :key="src"
        class="project__shot"
        type="button"
        aria-haspopup="dialog"
        :aria-label="`View ${project.title} screenshot ${i + 1} of ${project.images.length}`"
        @click="preview(i, $event)"
      >
        <span class="project__photo">
          <img
            :src="src"
            :alt="project.imageCaptions?.[i] ? t(project.imageCaptions[i]) : `${project.title} screenshot ${i + 1}`"
            :lang="project.imageCaptions?.[i] ? appState.lang : undefined"
            loading="lazy"
            decoding="async"
          />
        </span>
        <span v-if="project.imageCaptions?.[i]" class="project__caption" :lang="appState.lang">{{ t(project.imageCaptions[i]) }}</span>
        <span class="project__zoom" aria-hidden="true">+</span>
      </button>
    </div>
  </li>
</template>

<style scoped lang="scss">
.project {
  position: relative;
  padding: 1.75rem 0 2.15rem;

  // hand-drawn wavy rule between projects
  &::after {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: 10px;
    background: var(--c-ink);
    -webkit-mask: var(--squiggle) repeat-x left center / 40px 10px;
    mask: var(--squiggle) repeat-x left center / 40px 10px;
  }
}

.project__origin-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
}

.project__num {
  font-size: 0.85rem;
  color: var(--c-muted);
}

.project__origin {
  display: inline-flex;
  align-items: center;
  padding: 0.14rem 0.62rem;
  border: 2px solid var(--c-ink);
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  line-height: 1.35;
  rotate: -1deg;

  &.is-internship {
    border-color: var(--c-intern-border);
    background: var(--c-intern-bg);
    color: var(--c-intern-ink);
    box-shadow: 2px 2px 0 var(--c-ink);
  }

  &.is-personal {
    background: color-mix(in srgb, var(--c-accent) 16%, var(--c-bg));
    color: var(--c-ink);
    box-shadow: 2px 2px 0 var(--c-ink);
  }

  &.is-team {
    background: color-mix(in srgb, var(--c-ink) 7%, var(--c-bg));
    color: var(--c-ink);
    box-shadow: 2px 2px 0 var(--c-ink);
  }
}

.project__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
}

.project__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.project__title {
  width: fit-content;
  font-size: clamp(1.35rem, 2.2vw, 1.9rem);
  // marker highlight swipes in behind the name on hover
  background: linear-gradient(transparent 55%, color-mix(in srgb, var(--c-accent) 32%, transparent) 55% 90%, transparent 90%)
    no-repeat left / 0% 100%;
  transition: background-size 0.4s cubic-bezier(0.65, 0, 0.35, 1);

  .project:hover &,
  .project:focus-within & {
    background-size: 100% 100%;
  }
}

.project__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.45rem;
  font-size: 0.88rem;
  color: var(--c-muted);
}

.project__my-role {
  font-weight: 600;
}

.project__period {
  font-size: 0.84rem;
  color: var(--c-muted);
}

.project__year {
  padding: 0.05rem 0.55rem;
  border: 2px solid var(--c-ink);
  border-radius: 999px 820px 999px 760px / 760px 999px 820px 999px;
  color: var(--c-ink);
  font-size: 0.8rem;
  rotate: -3deg;
}

// tidy hand-inked tech stack stickers with monochrome logos
.project__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.75rem;
  padding: 0;
}

.project__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.58rem;
  border: 2px solid var(--c-ink);
  border-radius: 9px 6px 10px 5px / 6px 10px 5px 9px;
  background: color-mix(in srgb, var(--c-accent) 10%, var(--c-bg));
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.3;
  transition:
    translate 0.18s ease,
    background-color 0.18s ease;

  &:hover {
    translate: 0 -1px;
    background: color-mix(in srgb, var(--c-accent) 18%, var(--c-bg));
  }
}

.project__tag-icon {
  width: 0.88rem;
  height: 0.88rem;
  color: color-mix(in srgb, var(--c-accent) 40%, var(--c-ink));
}

.project__summary {
  max-width: 62ch;
  margin-top: 1rem;
  font-size: 0.96rem;
  line-height: 1.72;
}

.project__highlights {
  display: grid;
  max-width: 62ch;
  gap: 0.38rem;
  margin-top: 0.7rem;
  padding: 0;
  font-size: 0.9rem;
  line-height: 1.58;
  color: var(--c-muted);
  list-style: none;

  li {
    position: relative;
    padding-left: 1.25rem;

    // small hand-drawn marker dot in the accent ink
    &::before {
      content: '';
      position: absolute;
      left: 0.1rem;
      top: 0.52em;
      width: 0.45rem;
      height: 0.45rem;
      border-radius: 52% 44% 56% 42% / 44% 55% 45% 56%;
      background: var(--c-accent);
    }
  }
}

.project__backend {
  max-width: 62ch;
  margin-top: 0.95rem;
  padding: 0 0.95rem;
  border: 2px dashed color-mix(in srgb, var(--c-ink) 45%, transparent);
  border-radius: 12px 6px 14px 6px / 6px 12px 6px 11px;
  background: color-mix(in srgb, var(--c-ink) 4%, var(--c-bg));
  font-size: 0.84rem;
  line-height: 1.62;
  color: var(--c-muted);

  p {
    padding-bottom: 0.78rem;
  }
}

.project__backend-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  cursor: pointer;
  list-style: none;

  &::-webkit-details-marker {
    display: none;
  }
  font-size: 0.78rem;
  font-weight: 700;
  color: color-mix(in srgb, var(--c-accent) 78%, var(--c-ink));
}

.project__backend-icon,
.project__backend-chevron {
  width: 1.05em;
  height: 0.8em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.project__backend-chevron {
  margin-inline-start: auto;
  transition: rotate 0.2s ease;

  [open] > .project__backend-label & {
    rotate: 180deg;
  }
}

.project__replays {
  display: grid;
  gap: 0.5rem;
  max-width: 62ch;
  margin-top: 0.95rem;
  padding: 0.72rem 0.9rem;
  border: 2px solid color-mix(in srgb, var(--c-ink) 30%, transparent);
  border-radius: 12px 7px 14px 6px / 7px 13px 6px 11px;
  background: color-mix(in srgb, var(--c-intern-bg) 32%, var(--c-bg));
}

.project__replays-label {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--c-ink);
}

.project__replays-icon {
  width: 0.95rem;
  height: 0.95rem;
}

.project__replay-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.42rem;
}

.project__replay-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.25rem;
  padding: 0.25rem 0.65rem;
  border: 2px solid var(--c-ink);
  border-radius: 999px;
  background: var(--c-bg);
  box-shadow: 2px 2px 0 var(--c-ink);
  color: var(--c-ink);
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.25;
  transition:
    translate 0.18s ease,
    box-shadow 0.18s ease,
    background-color 0.18s ease;

  &:hover,
  &:focus-visible {
    translate: 0 -2px;
    background: var(--c-intern-bg);
    color: var(--c-intern-ink);
    box-shadow: 3px 3.5px 0 var(--c-ink);
  }

  &:active {
    translate: 1px 1px;
    box-shadow: 1px 1px 0 var(--c-ink);
  }

  @media (max-width: 900px), (pointer: coarse) {
    min-height: 2.75rem;
    padding: 0.4rem 0.8rem;
  }
}

.project__replay-play {
  width: 0.72rem;
  height: 0.72rem;
  flex-shrink: 0;
  fill: currentColor;
}

.project__shots {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
  margin-top: 1.5rem;
  padding: 0 0.4rem;

  // tall screenshots (posters, phone screens) get a shorter crop so the list stays compact
  &.is-portrait .project__photo {
    aspect-ratio: 4 / 3;
  }

  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.35rem;
    padding: 0 0.2rem;
  }
}

// polaroid taped onto the page
.project__shot {
  position: relative;
  display: block;
  padding: 0.5rem 0.5rem 2rem;
  border: 3px solid var(--c-ink);
  border-radius: 6px 4px 7px 3px;
  background: var(--c-bg);
  box-shadow: 4px 5px 0 var(--c-ink);
  cursor: zoom-in;
  text-align: left;
  rotate: -1.6deg;
  transition:
    translate 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    rotate 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.3s ease;

  &:nth-child(2n) {
    rotate: 1.6deg;
  }

  @media (max-width: 600px) {
    rotate: -0.8deg;

    &:nth-child(2n) {
      rotate: 0.8deg;
    }
  }

  // strip of tape over the top edge
  &::before {
    content: '';
    position: absolute;
    top: -0.7rem;
    left: 50%;
    z-index: 1;
    width: 34%;
    height: 1.35rem;
    translate: -50% 0;
    rotate: -4deg;
    border: 1.5px solid color-mix(in srgb, var(--c-ink) 35%, transparent);
    background: color-mix(in srgb, var(--c-accent) 26%, transparent);
  }

  &:nth-child(2n)::before {
    rotate: 5deg;
  }

  &:focus-visible,
  &:hover {
    translate: 0 -5px;
    rotate: 0deg;
    box-shadow: 7px 9px 0 var(--c-ink);
  }
}

.project__photo {
  position: relative;
  display: block;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border: 2px solid var(--c-ink);
  background: var(--c-muted);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
    transition: filter 0.35s ease;
  }

  // subtle warm paper wash at rest so dark UIs stay sharp and legible, lifting to full color on hover
  @media (hover: hover) and (pointer: fine) {
    img {
      filter: saturate(0.84) contrast(1.03);
    }

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--c-tint);
      opacity: 0.16;
      mix-blend-mode: multiply;
      transition: opacity 0.3s ease;
    }

    .project__shot:hover &,
    .project__shot:focus-visible & {
      img {
        filter: none;
      }

      &::after {
        opacity: 0;
      }
    }
  }
}

.project__caption {
  position: absolute;
  left: 0.6rem;
  right: 2.3rem;
  bottom: 0.42rem;
  overflow: hidden;
  font-size: 0.76rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--c-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project__zoom {
  position: absolute;
  right: 0.35rem;
  bottom: 0.2rem;
  display: grid;
  width: 1.6rem;
  aspect-ratio: 1;
  place-items: center;
  border: 2px solid var(--c-ink);
  border-radius: 50% 45% 52% 48%;
  color: var(--c-ink);
  background: var(--c-bg);
  font-family: var(--font-display);
  font-size: 1rem;
  line-height: 1;
}

.project__cta {
  flex-shrink: 0;
}
</style>
