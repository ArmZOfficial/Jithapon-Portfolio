<script setup lang="ts">
import { onBeforeUnmount, onMounted, watchEffect } from 'vue'
import WebGLCanvas from './components/WebGLCanvas.vue'
import AppLoader from './components/AppLoader.vue'
import { appState, saveTheme } from './stores/app'
import { palettes } from './theme'
import { setupMood } from './mood'

// keep CSS colors in sync with the same palette the shaders use
watchEffect(() => {
  const p = palettes[appState.theme]
  const root = document.documentElement.style
  root.setProperty('--c-bg', p.bg)
  root.setProperty('--c-ink', p.ink)
  root.setProperty('--c-muted', p.muted)
  root.setProperty('--c-paper', p.paper)
  root.setProperty('--c-accent', p.accent)
  root.setProperty('--c-tint', p.tint)
  root.setProperty('--c-card', p.card)
  root.setProperty('--c-card-ink', p.cardInk)
  root.setProperty('--c-card-muted', p.cardMuted)
  root.setProperty('--c-intern-bg', p.internBg)
  root.setProperty('--c-intern-border', p.internBorder)
  root.setProperty('--c-intern-ink', p.internInk)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.bg)
  saveTheme(appState.theme)
})

let disposeMood = () => {}
onMounted(() => (disposeMood = setupMood()))
onBeforeUnmount(() => disposeMood())
</script>

<template>
  <WebGLCanvas />
  <div class="content">
    <RouterView />
  </div>
  <AppLoader />
</template>

<style scoped lang="scss">
.content {
  position: relative;
  z-index: 1;
  height: 100%;
}
</style>
