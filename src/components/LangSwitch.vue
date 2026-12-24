<script setup lang="ts">
import { appState, toggleLang } from '@/stores/app'
</script>

<template>
  <button
    type="button"
    class="lang label"
    :lang="appState.lang"
    :aria-label="appState.lang === 'th' ? 'เปลี่ยนเป็นภาษาอังกฤษ (EN)' : 'Switch to Thai (TH)'"
    @click="toggleLang"
  >
    <span :class="{ 'is-active': appState.lang === 'th' }" aria-hidden="true">TH</span>
    <span :class="{ 'is-active': appState.lang === 'en' }" aria-hidden="true">EN</span>
  </button>
</template>

<style scoped lang="scss">
.lang {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  min-height: 2.75rem;
  padding: 0.25rem;
  border: 0;
  background: none;

  span {
    padding: 0.1rem 0.5rem;
    border: 2px solid transparent;
    border-radius: 999px;
    color: var(--c-muted);
  }

  .is-active {
    border-color: var(--c-ink);
    color: var(--c-ink);
  }

  &:hover span:not(.is-active) {
    color: var(--c-ink);
  }
}
</style>
