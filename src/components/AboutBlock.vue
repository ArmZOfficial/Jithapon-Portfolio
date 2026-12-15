<script setup lang="ts">
import CtaLink from './CtaLink.vue'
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

    <div v-if="profile.links.length || profile.email" class="about__links">
      <span v-for="link in profile.links" :key="link.href" data-reveal>
        <CtaLink :href="link.href" :label="link.label" />
      </span>
      <span v-if="profile.email" data-reveal>
        <CopyEmail :email="profile.email" />
      </span>
    </div>
  </section>
</template>

<style scoped lang="scss">
.about {
  display: grid;
  gap: 1.5rem;
}

.about__head {
  display: grid;
  justify-items: start;
  gap: 0.35rem;
}

.about__hello {
  font-size: 0.85rem;
  color: var(--c-muted);
}

.about__name {
  font-size: clamp(1.5rem, 2.4vw, 2rem);
  line-height: 1.05;
  rotate: -1.5deg;
}

// the role as a sticker, in the readable body font
.about__role {
  margin-top: 0.4rem;
  padding: 0.2rem 0.7rem;
  border: 2px solid var(--c-ink);
  border-radius: 10px 6px 12px 5px / 6px 11px 5px 10px;
  background: color-mix(in srgb, var(--c-accent) 14%, var(--c-bg));
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.4;
  rotate: 1deg;
}

.about__bio {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  font-size: 0.95rem;
  line-height: 1.75;
  color: var(--c-muted);
  text-wrap: pretty;

  // lead line: darker and a touch bigger, so the eye has somewhere to start
  p:first-child {
    font-size: 1.05rem;
    font-weight: 600;
    line-height: 1.6;
    color: var(--c-ink);
  }
}

.about__links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}
</style>
