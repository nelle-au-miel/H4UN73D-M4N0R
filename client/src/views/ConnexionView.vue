<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { connexion } from '../api.js'

const router = useRouter()
const courriel = ref('')
const motDePasse = ref('')
const erreur = ref('')

const fond = { '--image': 'url(/images/home.jpg)' }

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
  <div class="page" :style="fond">
    <h1>👻 H4UN73D M4N0R 👻</h1>
    <h2>Connexion</h2>
    <form @submit.prevent="envoyer">
      <input v-model="courriel" type="email" placeholder="Courriel" />
      <input v-model="motDePasse" type="password" placeholder="Mot de passe" />
      <button type="submit">Se connecter</button>
    </form>
    <p v-if="erreur" class="erreur">{{ erreur }}</p>
    <p>Pas de compte ? <RouterLink to="/inscription">S'inscrire</RouterLink></p>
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