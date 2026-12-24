import { appState } from '@/stores/app'

export type Lang = 'th' | 'en'
export type Localized = Record<Lang, string>

/** The text in the visitor's language. Reactive: re-reads when appState.lang changes. */
export const t = (text: Localized) => text[appState.lang]
