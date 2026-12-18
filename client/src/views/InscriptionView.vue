<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { inscription } from '../api.js'

const router = useRouter()
const courriel = ref('')
const motDePasse = ref('')
const erreurs = ref({})

async function envoyer() {
  erreurs.value = {}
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
  <h1>Inscription</h1>
  <form @submit.prevent="envoyer">
    <input v-model="courriel" type="email" placeholder="Courriel" />
    <span v-if="erreurs.courriel">{{ erreurs.courriel }}</span>
    <input v-model="motDePasse" type="password" placeholder="Mot de passe (8 caractères min.)" />
    <span v-if="erreurs.motDePasse">{{ erreurs.motDePasse }}</span>
    <button type="submit">Créer mon compte</button>
  </form>
  <p v-if="erreurs.general">{{ erreurs.general }}</p>
</template>