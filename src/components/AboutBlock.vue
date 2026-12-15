<script setup lang="ts">
import CopyEmail from './CopyEmail.vue'
import { profile } from '@/data/profile'
</script>

<template>
  <section class="about">
    <header class="about__head">
      <p class="about__hello label" data-reveal>{{ profile.greeting }}</p>
      <h3 class="about__name title" data-split>{{ profile.fullName }}</h3>
      <p class="about__role" data-reveal>
        {{ profile.title }}<template v-if="profile.city"> · {{ profile.city }}</template>
      </p>
    </header>

    <div v-if="profile.bio.length" class="about__bio text" lang="th">
      <p v-for="(line, i) in profile.bio" :key="i" data-reveal>{{ line }}</p>
    </div>

    <div v-if="profile.stack.length" class="about__stack-wrap" data-reveal>
      <p class="about__label label">Stack</p>
      <ul class="about__stack" aria-label="Tech stack">
        <li v-for="tech in profile.stack" :key="tech" class="about__chip">{{ tech }}</li>
      </ul>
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
  gap: 1.15rem;
}

.about__head {
  display: grid;
  justify-items: start;
  gap: 0.3rem;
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
  gap: 0.6rem;
  font-size: 0.92rem;
  line-height: 1.68;
  color: var(--c-muted);
  text-wrap: pretty;

  // lead line: darker and a touch bigger, so the eye has somewhere to start
  p:first-child {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.55;
    color: var(--c-ink);
  }
}

.about__label {
  font-size: 0.78rem;
  color: var(--c-muted);
}

.about__stack-wrap,
.about__links-wrap {
  display: grid;
  gap: 0.45rem;
}

.about__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.about__chip {
  padding: 0.13rem 0.48rem;
  border: 2px solid var(--c-ink);
  border-radius: 9px 6px 11px 5px / 6px 10px 5px 9px;
  background: color-mix(in srgb, var(--c-accent) 10%, var(--c-bg));
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.3;
  rotate: -1deg;

  &:nth-child(2n) {
    rotate: 1.2deg;
  }

  &:nth-child(3n) {
    rotate: -0.4deg;
  }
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
  min-height: 2.5rem;
  padding: 0.35rem 0.75rem;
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
