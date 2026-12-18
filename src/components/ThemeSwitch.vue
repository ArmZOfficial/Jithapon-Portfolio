<script setup lang="ts">
import { computed } from 'vue'
import { appState, toggleThemeAt } from '@/stores/app'

const isDark = computed(() => appState.theme === 'dark')

function toggle(e: MouseEvent) {
  // keyboard "clicks" have no pointer position → spill from the button's center
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const fromPointer = e.detail > 0
  const origin = fromPointer
    ? { x: e.clientX, y: e.clientY }
    : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  toggleThemeAt(origin)
}
</script>

<template>
  <button
    type="button"
    class="switch label"
    role="switch"
    :aria-checked="isDark"
    aria-label="Dark mode"
    @click="toggle"
  >
    <span class="switch__text" aria-hidden="true">{{ isDark ? 'lights on?' : 'lights off?' }}</span>
    <span class="switch__track" aria-hidden="true">
      <span class="switch__knob" />
    </span>
  </button>
</template>

<style scoped lang="scss">
.switch {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 2.75rem;
  border: 0;
  background: none;
  padding: 0.25rem;
}

.switch__track {
  position: relative;
  width: 3.4rem;
  height: 1.8rem;
  border: 3px solid var(--c-ink);
  border-radius: 999px;
  background: var(--c-bg);
  // slightly wonky, hand-drawn feel
  rotate: -3deg;
  transition:
    background-color var(--ease-theme),
    border-color var(--ease-theme);
}

.switch__knob {
  position: absolute;
  top: 50%;
  left: 0.2rem;
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 50%;
  background: var(--c-ink);
  translate: 0 -50%;
  transition:
    left 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
    background-color var(--ease-theme);

  [aria-checked='true'] & {
    left: calc(100% - 1.35rem);
  }
}

.switch:hover .switch__track {
  rotate: 3deg;
}

// phones: the toggle pill needs the room — keep just the switch itself
@media (max-width: 560px) {
  .switch__text {
    display: none;
  }
}
</style>
