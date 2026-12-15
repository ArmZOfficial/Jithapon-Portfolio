<script setup lang="ts">
import CtaLink from './CtaLink.vue'
import CopyEmail from './CopyEmail.vue'
import { profile } from '@/data/profile'
</script>

<template>
  <section class="about">
    <h3 class="about__title title" data-split>
      {{ profile.greeting }},<br />
      {{ profile.title }}<template v-if="profile.city"><br />based in {{ profile.city }}</template>
    </h3>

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
  gap: 1rem;
}

.about__title {
  font-size: clamp(1.4rem, 2.2vw, 1.8rem);
  rotate: -1.5deg;
}

.about__bio {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  color: var(--c-muted);
  line-height: 1.7;
}

.about__links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}
</style>
