<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// Se recalcule à chaque changement d'écran
const utilisateur = computed(() => {
  route.path
  return JSON.parse(localStorage.getItem('utilisateur') || 'null')
})

function deconnexion() {
  localStorage.removeItem('jeton')
  localStorage.removeItem('utilisateur')
  router.push('/connexion')
}
</script>

<template>
  <nav v-if="utilisateur">
    <RouterLink to="/partie">Jouer</RouterLink> |
    <RouterLink to="/classement">Classement</RouterLink> |
    <RouterLink to="/historique">Historique</RouterLink> |
    <template v-if="utilisateur.role === 'admin'">
      <RouterLink to="/admin">Admin</RouterLink> |
    </template>
    {{ utilisateur.courriel }}
    <button @click="deconnexion">Se déconnecter</button>
  </nav>
  <RouterView />
</template>