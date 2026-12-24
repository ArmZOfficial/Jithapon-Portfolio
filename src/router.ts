import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import { projects } from './data/projects'

const slugs = projects.map(({ slug }) => slug)

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // same view with the panel open at that project; each one also gets its own HTML for link previews (vite.config.ts)
    { path: `/work/:slug(${slugs.join('|')})`, name: 'project', component: HomeView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// links shared before /work/<slug> existed look like /#<slug>
router.beforeEach((to) => {
  const slug = to.hash.slice(1)
  if (to.name === 'home' && slugs.includes(slug)) {
    return { name: 'project', params: { slug }, query: to.query, replace: true }
  }
})
