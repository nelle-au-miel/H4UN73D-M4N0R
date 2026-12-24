<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { inscription } from '../api.js'

const router = useRouter()
const courriel = ref('')
const motDePasse = ref('')
const confirmation = ref('')
const erreurs = ref({})

async function envoyer() {
  erreurs.value = {}
  if (motDePasse.value !== confirmation.value) {
    erreurs.value = { confirmation: 'Les mots de passe ne correspondent pas.' }
    return
  }
  try {
    const donnees = await inscription(courriel.value, motDePasse.value)
    localStorage.setItem('jeton', donnees.jeton)
    localStorage.setItem('utilisateur', JSON.stringify(donnees.utilisateur))
    router.push('/partie')
  } catch (e) {
    erreurs.value = e.response?.data?.erreurs ?? { general: 'Erreur.' }
  }
}
</script>


<template>
  <div class="page">
    <h1>Inscription</h1>
    <form @submit.prevent="envoyer">
      <input v-model="courriel" type="email" placeholder="Courriel" />
      <span v-if="erreurs.courriel">{{ erreurs.courriel }}</span>
      <input v-model="motDePasse" type="password" placeholder="Mot de passe (8 caractères min.)" />
      <span v-if="erreurs.motDePasse">{{ erreurs.motDePasse }}</span>
      <input v-model="confirmation" type="password" placeholder="Confirmer le mot de passe" />
      <span v-if="erreurs.confirmation">{{ erreurs.confirmation }}</span>
      <button type="submit">Créer mon compte</button>
    </form>
    <p v-if="erreurs.general">{{ erreurs.general }}</p>
    <p>Déjà un compte ? <RouterLink to="/connexion">Se connecter</RouterLink></p>
  </div>
</template>

<style scoped>
/* Centre le contenu au milieu de l'écran, en hauteur et en largeur */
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