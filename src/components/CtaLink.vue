<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { bounceChars, splitChars, type SplitText } from '@/utils/gsap'
import { markerFontReady } from '@/utils/fonts'

withDefaults(defineProps<{ href: string; label: string; external?: boolean }>(), {
  external: true,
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
    <span class="cta__icon" aria-hidden="true">→</span>
    <span ref="labelEl" class="cta__label">{{ label }}</span>
  </a>
</template>

<style scoped lang="scss">
.cta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover .cta__icon,
  &:focus-visible .cta__icon {
    translate: 0.35rem 0;
  }
}

.cta__icon {
  transition: translate 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
</style>
