import { createRouter, createWebHistory } from 'vue-router'
import ConnexionView from '../views/ConnexionView.vue'
import PartieView from '../views/PartieView.vue'
import IntrouvableView from '../views/IntrouvableView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/connexion' },
    { path: '/connexion', component: ConnexionView },
    { path: '/partie', component: PartieView },
    { path: '/:chemin(.*)*', component: IntrouvableView },
  ],
})