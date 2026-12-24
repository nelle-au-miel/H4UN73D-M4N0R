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

<style>
body {
  background: #0d0d12;
  color: #ddd;
  font-family: Georgia, serif;
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
  text-align: center;
}
nav { margin-bottom: 16px; }
a { color: #f0d9a0; }
input { margin: 4px; padding: 6px; }
form { display: flex; flex-direction: column; align-items: center; gap: 6px; }
table { margin: 0 auto; }
th, td { padding: 4px 14px; }
ul { display: inline-block; text-align: left; }
</style>