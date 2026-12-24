<div align="center">

<img src="public/og-image.jpg" alt="A hand-drawn cartoon of Jithapon on a yellow page, with the title Hello, my name is Jithapon" width="100%" />

# Jithapon Sonpratas · Interactive Portfolio

**A hand-drawn me that lives in your browser.** It watches your cursor, pulls faces, and gets grumpy when you grab it.
You pull a cord to turn the lights off and stretch a finger to see my work.

![Vue 3](https://img.shields.io/badge/Vue_3-42b883?style=flat-square&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![GLSL](https://img.shields.io/badge/GLSL_shaders-5586a4?style=flat-square&logo=opengl&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0ae448?style=flat-square&logo=greensock&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646cff?style=flat-square&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## ✨ Highlights

|  |  |
| --- | --- |
| 🧑‍🎨 **A mascot with moods** | The head follows your cursor and blinks. It grins at anything clickable and dozes off after 12 seconds alone. Each mood shows in the tab title (`:)` `:D` `:o` `zZz` `x/`), and when you switch tabs it reads *"Jithapon misses you :("*. |
| ✋ **Grab its face** | Drag the head and it stretches, squints `>_<` and frowns. Let go and it snaps back with an elastic wobble. |
| 💡 **Pull-cord dark mode** | Tug the cord and the new theme spills across the screen tile by tile. A single shared transition drives both the WebGL scene and the DOM. |
| 👉 **Stretchy reach-hand** | Grab the finger poking in from the right and pull. It stretches like taffy, and once it's past a third of the way it opens the work panel. |
| ☕ **Toys you can throw** | A coffee cup, a pencil and a star are all draggable. Flick one and it keeps its momentum and spins. |
| 📱 **Live phone mockup** | Hover a project and its screen appears on a hand-drawn phone. |
| 🖼️ **Polaroid screenshots** | Screenshots are taped onto the page and printed in the theme's ink until you hover them. Click one and it flies out of its thumbnail into a lightbox. |
| ✏️ **Line boil** | Every drawing redraws at 8 fps with a shader wobble, so the whole page feels hand-animated. |

<table>
  <tr>
    <td width="50%"><img src="docs/dark-mode.jpg" alt="The same page in dark mode: white chalk lines on black, the mascot grinning with purple eyes" /></td>
    <td width="50%"><img src="docs/panel.jpg" alt="The side panel open over the yellow page, with the About text and taped project screenshots" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Lights off: the night-shift alter ego</sub></td>
    <td align="center"><sub>The work panel, with paper, stickers and polaroids</sub></td>
  </tr>
</table>

---

## 🧠 How it works

The page is a **single full-screen WebGL canvas behind a regular Vue app**. There are no 3D models. Everything is flat hand-drawn sprites, brought to life by shaders and physics.

```
Vue app (DOM)                         WebGL (Three.js, orthographic, 1 unit = 1 CSS px)
├─ side panel, lightbox, loader       ├─ Background   paper grain + theme "spill" transition
├─ theme switch, mood → tab title     ├─ Mascot       head / eyes / brows / mouth parts, moods, grab
└─ a11y fallbacks (keyboard, SR)      ├─ PullCord     spring-driven cord + knob + pointing hand
                │                     ├─ ReachHand    stretchable finger that opens the panel
                ▼                     ├─ Draggables   cup, pencil, star with throw physics
        reactive store (app.ts) ◄────►└─ PhoneMockup  project screen on a drawn phone
```

- **Sprite atlases drawn in code.** The mascot and props are painted into canvas sprite sheets at runtime, so no image downloads block the first frame. Drop a `.webp` with the same layout into `public/sprites/` and it replaces the placeholder art.
- **Theme-aware ink.** Sprites are drawn in pure black, white and blue. The fragment shader maps those to the active palette's ink, paper and accent, so one set of art serves both themes, including the transition between them.
- **One interaction layer.** The canvas has `pointer-events: none`. A small `Interaction` module hit-tests every grabbable object (mascot, cord, hand, toys) and routes `grab → drag → release` to the closest one, while the DOM stays fully usable.
- **Motion with care.** Elastic eases come from GSAP and stepped "on twos" timing gives the hand-animated feel. Everything respects `prefers-reduced-motion`.

---

## 🚀 Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Add `?debug` to the URL for dev shortcuts:

| Key | Action |
| --- | --- |
| `1`–`5` | Pin the mascot's mood: idle · happy · surprised · sleepy · grumpy |
| `0` | Back to automatic moods |
| `t` | Toggle light / dark theme |
| `s` | Download the mascot sprite sheet as a template to draw over |

---

## 🗂️ Project structure

```
src/
├─ data/            profile.ts (name, bio, links) · projects.ts (work entries)
├─ components/      SidePanel · ProjectItem · ProjectLightbox · AboutBlock · ThemeSwitch · AppLoader
├─ webgl/
│  ├─ Experience.ts renderer, loop, resize; wires every object together
│  ├─ Interaction.ts pointer hit-testing and grab / drag / release
│  ├─ objects/      Background · Mascot · PullCord · ReachHand · Draggables · PhoneMockup
│  ├─ sprites/      code-drawn atlases + SpritePart (one quad per drawing)
│  └─ shaders/      sprite / background / screen GLSL
├─ mood.ts          mascot mood state machine + animated tab title
├─ theme.ts         light & dark palettes
└─ stores/app.ts    shared reactive state between Vue and WebGL
```

---

## 🎨 Make it yours

| File | What goes in it |
| --- | --- |
| `src/data/profile.ts` | Name, title, bio, links, email (enables a copy-to-clipboard button) |
| `src/data/projects.ts` | Projects: title, role, year, link, screenshots, optional `media` video. Written text has a `th` and an `en` version |
| `public/og/<slug>.jpg` | Link preview picture for `/work/<slug>`: 1200 × 630 |
| `src/theme.ts` | Light and dark palettes |
| `public/sprites/mascot.webp` | Your own mascot art: 1024 × 1024, a 4 × 4 grid of 256 px cells. Cell order is in `mascotAtlas.ts` |
| `public/sprites/props.webp` | Props art: 1024 × 768, a 4 × 3 grid. Cell order is in `propsAtlas.ts` |
| `public/videos/*.mp4` | Short looping clips for the phone screen (5–10 s, muted, ≤ 3 MB) |

> **Sprite colour rule:** black = ink, white = paper, `#0000FF` = accent. The real colours come from the theme.

---

## 🌐 Deployment

The repo is ready for **Vercel**: import it and press Deploy. `vercel.json` sets the build, the SPA rewrite and long-lived cache headers for hashed assets.

At build time, `vite.config.ts` fills in the canonical URL, Open Graph and JSON-LD tags. It also generates `robots.txt` and `sitemap.xml` from Vercel's production domain. For a custom domain, set the `SITE_URL` environment variable.

Netlify works too. `public/_redirects` is included.

---

## ♿ Accessibility & performance

- Every canvas interaction has a DOM equivalent. The **who? + work** button and the theme switch work by keyboard. The panel is `inert` while closed and returns focus to whatever opened it, the lightbox is a native modal `<dialog>`, and the page has real headings for screen readers.
- `prefers-reduced-motion` turns off the line boil, the elastic overshoots and the slide transitions.
- There are no runtime image requests for the art, and fonts are self-hosted. Three.js is the only large dependency, at about 140 kB gzipped.

---

## 🙏 Credits

- Interaction ideas inspired by the playful approach of [adrienlamy.fr](https://adrienlamy.fr/). All characters, artwork and copy here are original.
- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Mali](https://fonts.google.com/specimen/Mali) (SIL OFL), and [Permanent Marker](https://fonts.google.com/specimen/Permanent+Marker) (Apache 2.0), all self-hosted via Fontsource.
- Built with [Three.js](https://threejs.org/), [GSAP](https://gsap.com/), [Vue](https://vuejs.org/) and [Vite](https://vitejs.dev/).

<div align="center">

---

Made with ☕ and a lot of `elastic.out` by **[Jithapon Sonpratas](https://github.com/ArmZOfficial)** (`ArmZOfficial`)

</div>
