<script setup lang="ts">
import CtaLink from './CtaLink.vue'
import { appState } from '@/stores/app'
import type { Project } from '@/data/projects'

const props = defineProps<{ project: Project }>()
/** "Node.js · OBS WebSocket · …" → one sticker each */
const stack = props.project.role.split('·').map((part) => part.trim()).filter(Boolean)
  const actions = props.project.links?.length
  ? props.project.links
  : [{ label: props.project.cta, href: props.project.link }]
const emit = defineEmits<{
  preview: [project: Project, index: number, trigger: HTMLButtonElement]
}>()

function preview(index: number, event: MouseEvent) {
  const trigger = event.currentTarget
  if (trigger instanceof HTMLButtonElement) emit('preview', props.project, index, trigger)
}

// Keep the preview selected while the visitor moves from the project to the phone.
function selectProject() {
  appState.hoveredProject = props.project.slug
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
    <div class="project__head">
      <h4 class="project__title title" data-split>{{ project.title }}</h4>
      <div class="project__actions">
        <CtaLink
          v-for="action in actions"
          :key="action.href"
          class="project__cta"
          :href="action.href"
          :label="action.label"
          :icon="action.label === 'Code' ? 'github' : 'globe'"
        />
      </div>
    </div>
    <p class="project__meta">
      <span class="project__year label">{{ project.year }}</span>
      <template v-if="project.with">with {{ project.with }}</template>
    </p>
    <ul class="project__stack" aria-label="Built with">
      <li v-for="tool in stack" :key="tool" class="project__tag">{{ tool }}</li>
    </ul>

    <p class="project__summary" lang="th">{{ project.summary }}</p>

    <ul class="project__highlights" lang="th">
      <li v-for="point in project.highlights" :key="point">{{ point }}</li>
    </ul>

    <div v-if="project.backend" class="project__backend" lang="th">
      <span class="project__backend-label">เบื้องหลังระบบ</span>
      <p>{{ project.backend }}</p>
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
          <img :src="src" :alt="project.imageCaptions?.[i] ?? `${project.title} screenshot ${i + 1}`" loading="lazy" decoding="async" />
        </span>
        <span v-if="project.imageCaptions?.[i]" class="project__caption" lang="th">{{ project.imageCaptions[i] }}</span>
        <span class="project__zoom" aria-hidden="true">+</span>
      </button>
    </div>
  </li>
</template>

<style scoped lang="scss">
.project {
  position: relative;
  padding: 1.75rem 0 2.15rem;
  scroll-margin-top: 1.25rem;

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
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.4rem;
  font-size: 0.9rem;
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

// tech stack as little stickers, each a bit crooked
.project__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 0.75rem;
  padding: 0;
}

.project__tag {
  padding: 0.2rem 0.6rem;
  border: 2px solid var(--c-ink);
  border-radius: 10px 6px 12px 5px / 6px 11px 5px 10px;
  background: color-mix(in srgb, var(--c-accent) 12%, var(--c-bg));
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.8rem;
  line-height: 1.3;
  rotate: -1.5deg;

  &:nth-child(2n) {
    rotate: 1.5deg;
  }

  &:nth-child(3n) {
    rotate: -0.5deg;
  }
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
  padding: 0.7rem 0.9rem;
  border: 2px dashed color-mix(in srgb, var(--c-ink) 40%, transparent);
  border-radius: 10px 6px 12px 6px / 6px 11px 6px 10px;
  background: color-mix(in srgb, var(--c-ink) 4%, var(--c-bg));
  font-size: 0.84rem;
  line-height: 1.62;
  color: var(--c-muted);

  p {
    margin-top: 0.25rem;
  }
}

.project__backend-label {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  color: color-mix(in srgb, var(--c-accent) 76%, var(--c-ink));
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
