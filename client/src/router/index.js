import { createRouter, createWebHistory } from 'vue-router'
import ConnexionView from '../views/ConnexionView.vue'
import InscriptionView from '../views/InscriptionView.vue'
import PartieView from '../views/PartieView.vue'
import ClassementView from '../views/ClassementView.vue'
import HistoriqueView from '../views/HistoriqueView.vue'
import IntrouvableView from '../views/IntrouvableView.vue'
import AdminView from '../views/AdminView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/connexion' },
    { path: '/connexion', component: ConnexionView },
    { path: '/inscription', component: InscriptionView },
    { path: '/partie', component: PartieView, meta: { connecte: true } },
    { path: '/classement', component: ClassementView, meta: { connecte: true } },
    { path: '/historique', component: HistoriqueView, meta: { connecte: true } },
    { path: '/admin', component: AdminView, meta: { connecte: true, admin: true } },
    { path: '/:chemin(.*)*', component: IntrouvableView },
  ],
})

router.beforeEach((to) => {
  if (to.meta.connecte && !localStorage.getItem('jeton')) {
    return '/connexion'
  }
  if (to.meta.admin) {
    const utilisateur = JSON.parse(localStorage.getItem('utilisateur') || 'null')
    if (utilisateur?.role !== 'admin') return '/partie'
  }
})

export default router