<script setup lang="ts">
import { appState } from '@/stores/app'
</script>

<template>
  <!-- a hand reaching out of the panel's left edge, holding up a "✕ CLOSE" sign -->
  <button
    type="button"
    class="sign"
    :class="{ 'is-open': appState.panelOpen }"
    :inert="!appState.panelOpen"
    :tabindex="appState.panelOpen ? 0 : -1"
    aria-label="Close the panel"
    aria-controls="side-panel"
    @click="appState.panelOpen = false"
  >
    <svg class="sign__art" viewBox="0 0 170 210" aria-hidden="true">
      <g class="sign__board">
        <!-- stick -->
        <path d="M72 92 L80 196 L94 195 L88 91 Z" class="paper ink-line" />
        <!-- board -->
        <path
          d="M18 20 Q14 12 24 10 L142 6 Q154 6 154 18 L156 84 Q156 96 144 96 L26 100 Q14 100 14 88 Z"
          class="paper ink-line"
        />
        <!-- ✕ -->
        <path d="M64 26 L100 58 M100 24 L62 60" class="ink-line thick" />
        <text x="84" y="88" text-anchor="middle" class="sign__text">CLOSE</text>
      </g>
      <!-- sleeve: runs well past the box so its end is always tucked under the panel card -->
      <path d="M118 132 L320 116 L320 194 L120 178 Z" class="ink" />
      <!-- fist around the stick -->
      <path
        d="M70 140 Q74 124 96 124 L122 128 Q132 150 124 176 L96 180 Q72 180 68 166 Q62 152 70 140 Z"
        class="paper ink-line"
      />
      <path d="M72 148 Q90 146 104 150 M70 162 Q88 160 104 164" class="ink-line thin" />
    </svg>
  </button>
</template>

<style scoped lang="scss">
.sign {
  --sign-width: min(160px, 23vh);

  position: fixed;
  top: 1rem;
  // the sleeve's right end tucks into the panel's left edge (25vw, see SidePanel / layout.ts);
  // the board stays ~40px clear of the card so it never touches it, even mid-wiggle
  left: calc(25vw - var(--sign-width) - 36px);
  // under the panel card (z 2): the card covers the sleeve's end, so the arm comes out of it
  z-index: 1;
  width: var(--sign-width);
  padding: 0;
  border: 0;
  background: none;
  transform-origin: 85% 70%;
  translate: 60px 0;
  rotate: 25deg;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    translate 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    rotate 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.2s ease,
    visibility 0s linear 0.25s;

  &:not(.is-open) {
    transition-duration: 0.25s;
  }

  &.is-open {
    translate: 0 0;
    rotate: -4deg;
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition:
      translate 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.45s,
      rotate 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.45s,
      opacity 0.2s ease 0.45s,
      visibility 0s linear 0.45s;
  }

  // wave it away from the card (tilting left), never into it
  &.is-open:hover,
  &.is-open:focus-visible {
    rotate: -12deg;
    transition-delay: 0s;
  }

  // On small screens the panel header includes its own close button.
  @media (max-width: 900px) {
    display: none;
  }
}

.sign__art {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.paper {
  fill: var(--c-paper);
}

.ink {
  fill: var(--c-ink);
}

.ink-line {
  stroke: var(--c-ink);
  stroke-width: 6;
  stroke-linejoin: round;
  stroke-linecap: round;

  &.thick {
    fill: none;
    stroke-width: 9;
  }

  &.thin {
    fill: none;
    stroke-width: 4;
  }
}

.sign__text {
  font-family: var(--font-display);
  font-size: 24px;
  fill: var(--c-ink);
}
</style>
