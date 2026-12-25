<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { bounceChars, gsap, splitChars, type SplitText } from '@/utils/gsap'
import { markerFontReady } from '@/utils/fonts'
import { prefersReducedMotion } from '@/stores/app'

const props = defineProps<{ email: string }>()

const emailEl = ref<HTMLElement | null>(null)
const copiedEl = ref<HTMLElement | null>(null)
const status = ref('')
let emailSplit: SplitText | null = null
let copiedSplit: SplitText | null = null
let timeline: gsap.core.Timeline | null = null
let alive = true

onMounted(async () => {
  await markerFontReady
  if (!alive || !emailEl.value || !copiedEl.value) return
  emailSplit = splitChars(emailEl.value)
  copiedSplit = splitChars(copiedEl.value)
  gsap.set(copiedSplit.chars, { yPercent: 110, opacity: 0 })
  gsap.set(copiedEl.value, { opacity: 1 }) // hidden by CSS until its chars are tucked away
})

onBeforeUnmount(() => {
  alive = false
  timeline?.kill()
  emailSplit?.revert()
  copiedSplit?.revert()
})

function celebrate() {
  if (!emailSplit || !copiedSplit || prefersReducedMotion) return
  timeline?.kill()
  timeline = gsap
    .timeline()
    .to(emailSplit.chars, { yPercent: -110, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: 0.012 })
    .fromTo(
      copiedSplit.chars,
      { yPercent: 110, opacity: 0, rotation: () => gsap.utils.random(-30, 30) },
      { yPercent: 0, opacity: 1, rotation: 0, duration: 0.45, ease: 'back.out(3)', stagger: 0.035 },
      '-=0.1',
    )
    .to(copiedSplit.chars, { yPercent: -110, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: 0.02 }, '+=1.1')
    .fromTo(
      emailSplit.chars,
      { yPercent: 110, opacity: 0 },
      // immediateRender would hide the address before the first tween can slide it out
      { yPercent: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)', stagger: 0.012, immediateRender: false },
      '-=0.1',
    )
}

async function copy() {
  status.value = '' // so a second copy is announced too
  try {
    await navigator.clipboard.writeText(props.email)
    status.value = 'Email copied to clipboard'
    celebrate()
  } catch {
    // clipboard blocked (http, old browser…) — open the mail app instead
    window.location.href = `mailto:${props.email}`
  }
}

const bounce = () => emailSplit && !timeline?.isActive() && bounceChars(emailSplit.chars)
</script>

<template>
  <button type="button" class="copy cta label" @click="copy" @mouseenter="bounce" @focus="bounce">
    <svg class="copy__icon" viewBox="0 0 20 14" aria-hidden="true">
      <path d="M2 7.5 Q9 6.5 17 7 M12 2.5 L17.5 7 L11.5 11.5" />
    </svg>
    <span class="copy__labels">
      <span ref="emailEl" class="copy__email">{{ email }}</span>
      <span ref="copiedEl" class="copy__copied" aria-hidden="true">Copied!</span>
    </span>
    <span class="sr-only">(click to copy)</span>
  </button>
  <span class="sr-only" aria-live="polite">{{ status }}</span>
</template>

<style scoped lang="scss">
.copy {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 0;
  background: none;
  padding: 0;
  text-align: left;
  white-space: nowrap;
  font-size: min(1rem, 4.8cqi); // keeps the address on one line in any column width

  @media (max-width: 480px) {
    min-height: 2.75rem;
  }

  &:hover .copy__icon,
  &:focus-visible .copy__icon {
    translate: 0.35rem 0;
  }
}

.copy__icon {
  width: 1.05em;
  height: 0.75em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: translate 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.copy__labels {
  position: relative;
  display: inline-block;
  overflow: hidden;
  padding: 0.1em 0;
}

.copy__copied {
  position: absolute;
  left: 0;
  top: 0.1em;
  white-space: nowrap;
  opacity: 0;
}
</style>
