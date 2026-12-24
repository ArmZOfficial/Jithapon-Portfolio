<script setup lang="ts">
import TechIcon from './TechIcon.vue'
import { profile } from '@/data/profile'
</script>

<template>
  <div v-if="profile.stackGroups.length" class="stack">
    <p class="stack__label label">Stack</p>
    <div class="stack__groups">
      <div v-for="group in profile.stackGroups" :key="group.label" class="stack__group">
        <p class="stack__cat">{{ group.label }}</p>
        <ul class="stack__list" :aria-label="group.label">
          <li v-for="tech in group.items" :key="tech" class="stack__chip">
            <TechIcon :name="tech" class="stack__chip-icon" />
            <span>{{ tech }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.stack {
  display: grid;
  gap: 0.35rem;
}

.stack__label {
  font-size: 0.75rem;
  color: var(--c-muted);
}

.stack__groups {
  display: grid;
  gap: 0.48rem;
  padding: 0.55rem 0.65rem;
  border: 2px solid color-mix(in srgb, var(--c-ink) 22%, transparent);
  border-radius: 12px 7px 14px 6px / 7px 13px 6px 11px;
  background: color-mix(in srgb, var(--c-ink) 3%, var(--c-bg));
}

.stack__group {
  display: grid;
  gap: 0.24rem;
}

.stack__cat {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-muted);
}

.stack__list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.stack__chip {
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

.stack__chip-icon {
  width: 0.82rem;
  height: 0.82rem;
  color: color-mix(in srgb, var(--c-accent) 35%, var(--c-ink));
}
</style>
