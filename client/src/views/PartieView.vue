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

// L'image de la salle ; si elle n'existe pas, defaut.jpg prend sa place
function fond(nom) {
  return { '--image': `url(/salles/${nom}.jpg), url(/salles/defaut.jpg)` }
}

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
    const effet = r.effet_courage === 0 ? '' : `Courage ${signe}${r.effet_courage}`

    if (r.statut === 'terminee') {
      // Plus de carte de salle à l'écran : on garde la description de la dernière pièce
      message.value = `${r.salle.description} ${effet}`
      fin.value = r
      partie.value = null
    } else {
      // La carte affiche déjà la description : seulement l'effet
      message.value = effet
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

  <div v-if="partie" class="scene" :style="fond(partie.salle.id)">
    <div class="etat">
      <span>❤️ Courage : {{ partie.courage }} / 100</span>
      <span>⏳ Tours restants : {{ partie.tours_restants }}</span>
      <span>{{ partie.a_la_cle ? '🔑 Tu as la clé' : '🚫 Pas de clé' }}</span>
    </div>

    <p class="objectif">Objectif : trouve la clé, puis la porte de sortie.</p>

    <CarteSalle :salle="partie.salle" />
    <p class="message">{{ message }}</p>
    <p v-if="erreur" class="erreur">{{ erreur }}</p>

    <h3>Où aller ?</h3>
    <div class="portes">
      <button v-for="sortie in partie.sorties" :key="sortie.id" @click="aller(sortie)">
        {{ sortie.nom }}
      </button>
    </div>
    <p><button class="abandon" @click="abandon">Abandonner</button></p>
  </div>

<div v-else class="scene centre" :style="fond('defaut')">
    <div v-if="fin">
      <h2 v-if="fin.resultat === 'victoire'">🎉 Tu es sorti !</h2>
      <h2 v-else-if="fin.resultat === 'defaite'">💀 Tu es perdu dans le manoir...</h2>
      <h2 v-else>Tu as abandonné.</h2>
      <p v-if="message">{{ message }}</p>
      <p>Score : {{ fin.score }}</p>
    </div>

    <div v-else class="intro">
      <h2>Ton but : sortir du manoir avant minuit</h2>
      <ul>
        <li>Tu as <strong>15 tours</strong> : chaque déplacement en coûte un.</li>
        <li>Ton <strong>courage</strong> commence à 100. Les pièces hantées le font baisser, les refuges le font remonter.</li>
        <li>Une <strong>pièce piège</strong> cachée, différente à chaque partie, te retire 30 de courage.</li>
        <li>Trouve la <strong>🔑 clé</strong> : sans elle, la porte de sortie reste verrouillée.</li>
        <li>Tu gagnes en sortant avec la clé. Tu perds si ton courage tombe à 0 ou si tes tours sont épuisés.</li>
        <li>Ton score : ton courage restant + 10 points par tour restant.</li>
      </ul>
    </div>

    <p v-if="erreur" class="erreur">{{ erreur }}</p>
    <button @click="commencer">{{ fin ? 'Rejouer' : 'Commencer la partie' }}</button>
  </div>
</template>

<style scoped>
.intro { max-width: 520px; text-align: left; }
.intro li { margin-bottom: 6px; }
.objectif { opacity: .8; font-style: italic; }
.scene {
  position: relative;
  isolation: isolate;
  min-height: 70vh;
  padding: 24px;
  border-radius: 8px;
  color: #eee;
  background-color: #14141c;
  box-shadow: inset 0 0 120px 40px #000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  text-align: center;
}
.centre { justify-content: center; }
.centre h2 { font-size: 2rem; }
/* L'image est sur un calque séparé : le filtre ne touche pas le texte */
.scene::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background-image: var(--image);
  background-size: cover;
  background-position: center;
  filter: grayscale(1) sepia(.35) contrast(1.2) brightness(.45);
}
.etat {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 32px;
  font-size: 1.1rem;
}
.portes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.message {
  font-style: italic;
  color: #f0d9a0;
  min-height: 1.5em;
  margin: 8px 0;
}
.scene h3 { margin: 8px 0; }
.scene h3 { margin: 8px 0; }
.erreur { color: #ff8b8b; }
button { margin: 4px; padding: 8px 14px; cursor: pointer; }
.abandon { opacity: .7; }
</style>