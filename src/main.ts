import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import '@fontsource/permanent-marker'
import '@fontsource/fraunces/latin-600.css'
import '@fontsource/fraunces/latin-400-italic.css'
// body text: handwritten, Thai + Latin (OFL)
import '@fontsource/mali/400.css'
import '@fontsource/mali/600.css'
import './styles/main.scss'

createApp(App).use(router).mount('#app')
