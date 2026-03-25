import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import CreateLink from '../views/CreateLink.vue'
import LinkAnalytics from '../views/LinkAnalytics.vue'

const routes = [
  { path: '/', name: 'Dashboard', component: Dashboard },
  { path: '/create', name: 'Create', component: CreateLink },
  { path: '/analytics/:id', name: 'Analytics', component: LinkAnalytics }
]

export default createRouter({
  history: createWebHistory(),
  routes
})
