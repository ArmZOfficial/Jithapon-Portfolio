<script setup lang="ts">
import CopyEmail from './CopyEmail.vue'
import TechIcon from './TechIcon.vue'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { appState, type ProjectFilter } from '@/stores/app'

const emit = defineEmits<{ selectTrack: [filter: ProjectFilter] }>()

const countByFilter = {
  internship: projects.filter((p) => p.category === 'internship').length,
  personal: projects.filter((p) => p.category !== 'internship').length,
}

function chooseTrack(filter: Exclude<ProjectFilter, 'all'>) {
  const next: ProjectFilter = appState.projectFilter === filter ? 'all' : filter
  emit('selectTrack', next)
}
</script>

<template>
  <section class="about">
    <header class="about__head">
      <p class="about__hello label" data-reveal>{{ profile.greeting }}</p>
      <h3 class="about__name title" data-split>{{ profile.fullName }}</h3>
      <p class="about__role" data-reveal>
        {{ profile.title }}<template v-if="profile.nickname"> · {{ profile.nickname }}</template>
      </p>
    </header>

    <div v-if="profile.bio.length" class="about__bio text" lang="th">
      <p v-for="(line, i) in profile.bio" :key="i" data-reveal>{{ line }}</p>
    </div>

    <div v-if="profile.tracks.length" class="about__tracks-wrap" data-reveal>
      <p class="about__label label">In this portfolio</p>
      <div class="about__tracks" lang="th">
        <button
          v-for="track in profile.tracks"
          :key="track.filter"
          type="button"
          class="about__track"
          :class="[`is-${track.filter}`, { 'is-active': appState.projectFilter === track.filter }]"
          :aria-pressed="appState.projectFilter === track.filter"
          @click="chooseTrack(track.filter)"
        >
          <span class="about__track-top">
            <span class="about__track-badge">{{ track.badge }}</span>
            <span class="about__track-count">{{ countByFilter[track.filter] }} งาน</span>
          </span>
          <strong class="about__track-title">{{ track.title }}</strong>
          <span class="about__track-detail">{{ track.detail }}</span>
          <span class="about__track-cta" aria-hidden="true">
            {{ appState.projectFilter === track.filter ? 'คลิกอีกครั้งเพื่อแสดงทั้งหมด ×' : 'ดูงานกลุ่มนี้ ↓' }}
          </span>
        </button>
      </div>
    </div>

    <div v-if="profile.stackGroups.length" class="about__stack-wrap" data-reveal>
      <p class="about__label label">Stack</p>
      <div class="about__stack-groups">
        <div v-for="group in profile.stackGroups" :key="group.label" class="about__stack-group">
          <p class="about__stack-cat">{{ group.label }}</p>
          <ul class="about__stack" :aria-label="group.label">
            <li v-for="tech in group.items" :key="tech" class="about__chip">
              <TechIcon :name="tech" class="about__chip-icon" />
              <span>{{ tech }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div v-if="profile.links.length || profile.email" class="about__links-wrap" data-reveal>
      <p class="about__label label">Find me</p>
      <div class="about__links">
        <a
          v-for="link in profile.links"
          :key="link.href"
          class="about__social"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg v-if="link.icon === 'github'" class="about__social-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"
            />
          </svg>
          <svg v-else-if="link.icon === 'linkedin'" class="about__social-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M8.34 17.34V10.17H5.95V17.34H8.34M7.15 9.19A1.39 1.39 0 1 0 7.15 6.41A1.39 1.39 0 0 0 7.15 9.19M18.05 17.34V13.4C18.05 11.29 16.92 10.02 15.17 10.02C13.84 10.02 13.18 10.75 12.86 11.28V10.17H10.48C10.51 10.89 10.48 17.34 10.48 17.34H12.86V13.33C12.86 13.11 12.88 12.9 12.94 12.74C13.11 12.31 13.5 11.86 14.16 11.86C15.02 11.86 15.67 12.52 15.67 13.55V17.34H18.05Z"
            />
          </svg>
          <span class="label">{{ link.label }}</span>
        </a>
        <span v-if="profile.email">
          <CopyEmail :email="profile.email" />
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.about {
  display: grid;
  gap: 0.85rem;
}

.about__head {
  display: grid;
  justify-items: start;
  gap: 0.2rem;
}

.about__hello {
  font-size: 0.82rem;
  color: var(--c-muted);
}

.about__name {
  font-size: clamp(1.45rem, 2.3vw, 1.95rem);
  line-height: 1.05;
  rotate: -1.5deg;
}

// the role as a sticker, in the readable body font
.about__role {
  margin-top: 0.35rem;
  padding: 0.18rem 0.68rem;
  border: 2px solid var(--c-ink);
  border-radius: 10px 6px 12px 5px / 6px 11px 5px 10px;
  background: color-mix(in srgb, var(--c-accent) 14%, var(--c-bg));
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.84rem;
  font-weight: 600;
  line-height: 1.4;
  rotate: 1deg;
}

.about__bio {
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
  font-size: 0.86rem;
  line-height: 1.56;
  color: var(--c-muted);
  text-wrap: pretty;

  // lead line: darker and a touch bigger, so the eye has somewhere to start
  p:first-child {
    font-size: 0.94rem;
    font-weight: 600;
    line-height: 1.48;
    color: var(--c-ink);
  }
}

.about__label {
  font-size: 0.75rem;
  color: var(--c-muted);
}

.about__stack-wrap,
.about__tracks-wrap,
.about__links-wrap {
  display: grid;
  gap: 0.35rem;
}

.about__tracks {
  display: grid;
  gap: 0.45rem;
}

.about__track {
  display: grid;
  gap: 0.14rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.48rem 0.65rem;
  border: 2px solid var(--c-ink);
  border-radius: 12px 7px 14px 6px / 7px 13px 6px 11px;
  background: var(--c-bg);
  box-shadow: 3px 3px 0 var(--c-ink);
  color: var(--c-ink);
  text-align: left;
  transition:
    translate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease,
    background-color 0.2s ease,
    border-color 0.2s ease;

  &.is-internship {
    background: color-mix(in srgb, var(--c-intern-bg) 42%, var(--c-bg));
  }

  &.is-personal {
    background: color-mix(in srgb, var(--c-accent) 9%, var(--c-bg));
  }

  &:hover,
  &:focus-visible {
    translate: 0 -2px;
    box-shadow: 4px 5px 0 var(--c-ink);
  }

  &.is-active {
    translate: 0 -1px;
    box-shadow: 4px 4px 0 var(--c-ink);

    &.is-internship {
      background: var(--c-intern-bg);
      border-color: var(--c-intern-border);
      color: var(--c-intern-ink);
    }

    &.is-personal {
      background: color-mix(in srgb, var(--c-accent) 20%, var(--c-bg));
    }
  }
}

.about__track-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.about__track-badge {
  display: inline-block;
  padding: 0.06rem 0.45rem;
  border: 1.5px solid currentColor;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1.3;
}

.about__track-count {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--c-muted);

  .about__track.is-active.is-internship & {
    color: var(--c-intern-ink);
  }
}

.about__track-title {
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.3;
}

.about__track-detail {
  font-size: 0.74rem;
  line-height: 1.38;
  color: var(--c-muted);

  .about__track.is-active.is-internship & {
    color: color-mix(in srgb, var(--c-intern-ink) 86%, transparent);
  }
}

.about__track-cta {
  margin-top: 0.12rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: color-mix(in srgb, var(--c-accent) 70%, var(--c-ink));

  .about__track.is-active.is-internship & {
    color: var(--c-intern-ink);
  }
}

.about__stack-groups {
  display: grid;
  gap: 0.48rem;
  padding: 0.55rem 0.65rem;
  border: 2px solid color-mix(in srgb, var(--c-ink) 22%, transparent);
  border-radius: 12px 7px 14px 6px / 7px 13px 6px 11px;
  background: color-mix(in srgb, var(--c-ink) 3%, var(--c-bg));
}

.about__stack-group {
  display: grid;
  gap: 0.24rem;
}

.about__stack-cat {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-muted);
}

.about__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.about__chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.16rem 0.46rem;
  border: 1.8px solid var(--c-ink);
  border-radius: 8px 5px 9px 5px / 5px 8px 5px 8px;
  background: var(--c-bg);
  box-shadow: 1.5px 1.5px 0 var(--c-ink);
  color: var(--c-ink);
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.25;
  transition:
    translate 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease;

  &:hover {
    translate: 0 -1px;
    background: color-mix(in srgb, var(--c-accent) 14%, var(--c-bg));
    box-shadow: 2px 2.5px 0 var(--c-ink);
  }
}

.about__chip-icon {
  width: 0.82rem;
  height: 0.82rem;
  color: color-mix(in srgb, var(--c-accent) 35%, var(--c-ink));
}

.about__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.about__social {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.35rem;
  padding: 0.3rem 0.7rem;

  @media (max-width: 900px), (pointer: coarse) {
    min-height: 2.75rem;
    padding: 0.4rem 0.85rem;
  }
  border: 2.5px solid var(--c-ink);
  border-radius: 12px 7px 14px 6px / 7px 13px 6px 11px;
  background: var(--c-bg);
  box-shadow: 3px 3px 0 var(--c-ink);
  color: var(--c-ink);
  rotate: -1deg;
  transition:
    translate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    rotate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease,
    background-color 0.2s ease;

  &:nth-child(2n) {
    rotate: 1.2deg;
  }

  .label {
    font-size: 0.88rem;
  }

  &:hover,
  &:focus-visible {
    translate: 0 -3px;
    rotate: 0deg;
    background: color-mix(in srgb, var(--c-accent) 18%, var(--c-bg));
    box-shadow: 4px 5px 0 var(--c-ink);
  }

  &:active {
    translate: 1px 1px;
    box-shadow: 1px 1px 0 var(--c-ink);
  }
}

.about__social-icon {
  width: 1.1rem;
  height: 1.1rem;
  flex-shrink: 0;
}
</style>
