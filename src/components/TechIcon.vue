<script setup lang="ts">
import { computed } from 'vue'
import {
  siCplusplus,
  siDocker,
  siDrizzle,
  siElectron,
  siExpress,
  siFacebook,
  siFfmpeg,
  siFramer,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siObsstudio,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siRust,
  siSupabase,
  siTauri,
  siThreedotjs,
  siTypescript,
  siUpstash,
  siVuedotjs,
} from 'simple-icons'

const props = defineProps<{ name: string }>()

const BRAND_PATHS: Record<string, string> = {
  typescript: siTypescript.path,
  'next.js': siNextdotjs.path,
  react: siReact.path,
  vue: siVuedotjs.path,
  electron: siElectron.path,
  tauri: siTauri.path,
  'node.js': siNodedotjs.path,
  express: siExpress.path,
  mysql: siMysql.path,
  postgresql: siPostgresql.path,
  redis: siRedis.path,
  'upstash redis': siUpstash.path,
  supabase: siSupabase.path,
  python: siPython.path,
  rust: siRust.path,
  'c++': siCplusplus.path,
  docker: siDocker.path,
  ffmpeg: siFfmpeg.path,
  'three.js': siThreedotjs.path,
  'drizzle orm': siDrizzle.path,
  'obs websocket': siObsstudio.path,
  'obs plugin': siObsstudio.path,
  'obs studio': siObsstudio.path,
  'facebook live': siFacebook.path,
  motion: siFramer.path,
}

type CustomKind = 'audio' | 'speech' | 'download' | 'lan' | 'agent' | 'broadcast' | 'mixer' | 'camera'

const CUSTOM_KIND: Record<string, CustomKind> = {
  vst3: 'audio',
  whisper: 'speech',
  'yt-dlp': 'download',
  'lan control panel': 'lan',
  'ai agent': 'agent',
  'iconnex live': 'broadcast',
  'live broadcast': 'broadcast',
  'audio mixer': 'mixer',
  'multi-camera': 'camera',
}

const key = computed(() => props.name.trim().toLowerCase())
const brandPath = computed(() => BRAND_PATHS[key.value] ?? null)
const customKind = computed(() => CUSTOM_KIND[key.value] ?? null)
</script>

<template>
  <svg v-if="brandPath" class="tech-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" :d="brandPath" />
  </svg>
  <svg v-else-if="customKind" class="tech-icon tech-icon--stroke" viewBox="0 0 24 24" aria-hidden="true">
    <!-- VST3 audio waveform -->
    <path v-if="customKind === 'audio'" d="M3 12h2.5l2-6 3 12 2.5-9 2 6 2-3H21" />
    <!-- Whisper speech wave -->
    <path v-else-if="customKind === 'speech'" d="M12 4v16M8 7v10M16 7v10M4 10v4M20 10v4" />
    <!-- yt-dlp video download -->
    <path v-else-if="customKind === 'download'" d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16" />
    <!-- LAN control panel -->
    <path v-else-if="customKind === 'lan'" d="M5 10a10 10 0 0 1 14 0M8.5 13.5a5.5 5.5 0 0 1 7 0M12 17.5h.01" />
    <!-- Live broadcast signal -->
    <path
      v-else-if="customKind === 'broadcast'"
      d="M5.5 17.5a9 9 0 0 1 0-11M18.5 6.5a9 9 0 0 1 0 11M8.5 14.5a5 5 0 0 1 0-5M15.5 9.5a5 5 0 0 1 0 5M12 12h.01"
    />
    <!-- Audio mixer faders -->
    <path v-else-if="customKind === 'mixer'" d="M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 11h4" />
    <!-- Multi-camera -->
    <path v-else-if="customKind === 'camera'" d="M3 8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Zm13 2 5-3v10l-5-3" />
    <!-- AI agent node -->
    <path v-else d="M6 7h12v10H6zM9.5 11.5h.01M14.5 11.5h.01M12 4v3M9 20h6" />
  </svg>
</template>

<style scoped lang="scss">
.tech-icon {
  display: block;
  width: 0.92rem;
  height: 0.92rem;
  flex-shrink: 0;
  color: currentColor;

  &--stroke {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}
</style>
