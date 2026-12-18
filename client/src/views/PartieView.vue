<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { creerPartie, partieCourante, seDeplacer, abandonner } from '../api.js'
import CarteSalle from '../components/CarteSalle.vue'

const router = useRouter()
const partie = ref(null)   // la partie en cours, ou null
const fin = ref(null)      // le résultat d'une partie qui vient de finir
const message = ref('')
const erreur = ref('')

async function charger() {
  try {
    partie.value = await partieCourante()
  } catch (e) {
    if (e.response?.status === 401) return router.push('/connexion')
    partie.value = null   // 404 : aucune partie en cours
  }
}

async function commencer() {
  erreur.value = ''
  fin.value = null
  message.value = ''
  try {
    await creerPartie()
    await charger()
  } catch (e) {
    if (e.response?.status === 401) return router.push('/connexion')
    erreur.value = e.response?.data?.erreur ?? 'Impossible de commencer.'
  }
}

async function aller(sortie) {
  erreur.value = ''
  try {
    const r = await seDeplacer(partie.value.id, sortie.id)
    const signe = r.effet_courage > 0 ? '+' : ''
    message.value = `${r.salle.description} (courage ${signe}${r.effet_courage})`
    if (r.statut === 'terminee') {
      fin.value = r
      partie.value = null
    } else {
      await charger()
    }
  } catch (e) {
    if (e.response?.status === 401) return router.push('/connexion')
    erreur.value = e.response?.data?.erreurs?.salle_id
      ?? e.response?.data?.erreur
      ?? 'Déplacement impossible.'
  }
}

async function abandon() {
  const r = await abandonner(partie.value.id)
  fin.value = r
  partie.value = null
}

onMounted(charger)
</script>

<template>
  <h1>La maison hantée</h1>

  <div v-if="partie">
    <p>Courage : {{ partie.courage }} / 100 · Tours restants : {{ partie.tours_restants }}
      · Clé : {{ partie.a_la_cle ? '🔑 oui' : 'non' }}</p>
    <CarteSalle :salle="partie.salle" />
    <p v-if="message">{{ message }}</p>
    <p v-if="erreur">{{ erreur }}</p>

    <h3>Où aller ?</h3>
    <button v-for="sortie in partie.sorties" :key="sortie.id" @click="aller(sortie)">
      {{ sortie.nom }}
    </button>
    <p><button @click="abandon">Abandonner</button></p>
  </div>

  <div v-else>
    <div v-if="fin">
      <h2 v-if="fin.resultat === 'victoire'">🎉 Tu es sorti !</h2>
      <h2 v-else-if="fin.resultat === 'defaite'">💀 Tu es perdu dans le manoir...</h2>
      <h2 v-else>Tu as abandonné.</h2>
      <p v-if="message">{{ message }}</p>
      <p>Score : {{ fin.score }}</p>
    </div>
    <p v-if="erreur">{{ erreur }}</p>
    <button @click="commencer">Nouvelle partie</button>
  </div>
</template>