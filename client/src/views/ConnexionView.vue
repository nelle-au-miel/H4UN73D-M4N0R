<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { connexion } from '../api.js'

const router = useRouter()
const courriel = ref('')
const motDePasse = ref('')
const erreur = ref('')

async function envoyer() {
  erreur.value = ''
  try {
    const donnees = await connexion(courriel.value, motDePasse.value)
    localStorage.setItem('jeton', donnees.jeton)
    localStorage.setItem('utilisateur', JSON.stringify(donnees.utilisateur))
    router.push('/partie')
  } catch (e) {
    erreur.value = e.response?.data?.erreur ?? 'Erreur de connexion.'
  }
}
</script>

<template>
  <div class="page">
    <h1>Connexion</h1>
    <form @submit.prevent="envoyer">
      <input v-model="courriel" type="email" placeholder="Courriel" />
      <input v-model="motDePasse" type="password" placeholder="Mot de passe" />
      <button type="submit">Se connecter</button>
    </form>
    <p v-if="erreur">{{ erreur }}</p>
    <p>Pas de compte ? <RouterLink to="/inscription">S'inscrire</RouterLink></p>
  </div>
</template>


<style scoped>
.page {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
input {
  width: 300px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 12px;
  font-size: 1.05rem;
}
</style>