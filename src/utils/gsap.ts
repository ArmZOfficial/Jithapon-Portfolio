import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { prefersReducedMotion } from '@/stores/app'

gsap.registerPlugin(SplitText)

export { gsap, SplitText }

/** Split an element into chars (after the marker font has loaded, so widths are right). */
export function splitChars(el: HTMLElement) {
  return SplitText.create(el, { type: 'words,chars', charsClass: 'char' })
}

/** Letters hop one after another — used on link / button hover. */
export function bounceChars(chars: Element[]) {
  if (prefersReducedMotion || !chars.length) return
  gsap.fromTo(
    chars,
    { yPercent: 0, rotation: 0 },
    {
      yPercent: -32,
      rotation: () => gsap.utils.random(-14, 14),
      duration: 0.15,
      ease: 'power2.out',
      stagger: 0.025,
      yoyo: true,
      repeat: 1,
      overwrite: true,
    },
  )
}
