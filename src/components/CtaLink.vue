<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { bounceChars, splitChars, type SplitText } from '@/utils/gsap'
import { markerFontReady } from '@/utils/fonts'

withDefaults(defineProps<{ href: string; label: string; external?: boolean; icon?: 'arrow' | 'globe' | 'github' | 'play' }>(), {
  external: true,
  icon: 'arrow',
})

const labelEl = ref<HTMLElement | null>(null)
let split: SplitText | null = null
let alive = true

onMounted(async () => {
  await markerFontReady
  if (alive && labelEl.value) split = splitChars(labelEl.value)
})

onBeforeUnmount(() => {
  alive = false
  split?.revert()
})

const bounce = () => split && bounceChars(split.chars)
</script>

<template>
  <a
    class="cta label"
    :href="href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    @mouseenter="bounce"
    @focus="bounce"
  >
    <svg v-if="icon === 'github'" class="cta__badge" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"
      />
    </svg>
    <svg v-else-if="icon === 'globe'" class="cta__badge cta__badge--stroke" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9.5 H20.5 M3.5 14.5 H20.5 M12 3 C9.5 6.5 9.5 17.5 12 21 M12 3 C14.5 6.5 14.5 17.5 12 21" />
    </svg>
    <svg v-else-if="icon === 'play'" class="cta__badge cta__badge--stroke" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 5.5 L19 12 L7 18.5 Z" />
    </svg>
    <svg v-else class="cta__icon" viewBox="0 0 20 14" aria-hidden="true">
      <path d="M2 7.5 Q9 6.5 17 7 M12 2.5 L17.5 7 L11.5 11.5" />
    </svg>
    <span ref="labelEl" class="cta__label">{{ label }}</span>
  </a>
</template>

<style scoped lang="scss">
.cta {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.4rem;
  padding: 0.3rem 0.72rem;
  border: 2px solid var(--c-ink);
  border-radius: 10px 6px 12px 5px / 6px 11px 5px 10px;
  background: var(--c-bg);
  box-shadow: 2px 2px 0 var(--c-ink);
  font-size: 0.86rem;
  transition:
    translate 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease,
    background-color 0.2s ease;

  @media (max-width: 900px), (pointer: coarse) {
    min-height: 2.75rem;
    padding: 0.4rem 0.85rem;
  }

  &:hover,
  &:focus-visible {
    translate: 0 -2px;
    background: color-mix(in srgb, var(--c-accent) 16%, var(--c-bg));
    box-shadow: 3px 4px 0 var(--c-ink);
  }

  &:active {
    translate: 1px 1px;
    box-shadow: 1px 1px 0 var(--c-ink);
  }

  &:hover .cta__icon,
  &:focus-visible .cta__icon {
    translate: 0.2rem 0;
  }
}

.cta__icon {
  width: 0.95em;
  height: 0.7em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: translate 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.cta__badge {
  width: 1em;
  height: 1em;
  flex-shrink: 0;

  &--stroke {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.1;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}
</style>
