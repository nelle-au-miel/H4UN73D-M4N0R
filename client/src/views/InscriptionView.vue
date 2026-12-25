<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { inscription } from '../api.js'

const router = useRouter()
const courriel = ref('')
const motDePasse = ref('')
const confirmation = ref('')
const erreurs = ref({})

const fond = { '--image': 'url(/images/home.jpg)' }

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
  <div class="page" :style="fond">
    <h1>👻 H4UN73D M4N0R 👻</h1>
    <h2>Inscription</h2>
    <form @submit.prevent="envoyer">
      <input v-model="courriel" type="email" placeholder="Courriel" />
      <span v-if="erreurs.courriel" class="erreur">{{ erreurs.courriel }}</span>
      <input v-model="motDePasse" type="password" placeholder="Mot de passe (8 caractères min.)" />
      <input v-model="confirmation" type="password" placeholder="Confirmer le mot de passe" />
      <span v-if="erreurs.motDePasse" class="erreur">{{ erreurs.motDePasse }}</span>
      <button type="submit">Créer mon compte</button>
    </form>
    <p v-if="erreurs.general" class="erreur">{{ erreurs.general }}</p>
    <p>Déjà un compte ? <RouterLink to="/connexion">Se connecter</RouterLink></p>
  </div>
</template>

<style scoped>
.page {
  position: relative;
  isolation: isolate;
  min-height: 70vh;
  padding: 24px;
  color: #eee;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.page::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  background-image: radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,.9) 100%), var(--image);
  background-size: cover;
  background-position: center;
  filter: grayscale(1) sepia(.35) contrast(1.2) brightness(.55);
}
.erreur { color: #ff8b8b; }
input {
  width: 300px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 12px;
  font-size: 1.05rem;
}
</style>