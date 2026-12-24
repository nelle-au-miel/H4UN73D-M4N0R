<script setup>
import { ref, onMounted } from 'vue'
import CarteSalle from '../components/CarteSalle.vue'
import { listerSalles, creerSalle, modifierSalle, supprimerSalle } from '../api.js'

const salles = ref([])
const erreurs = ref({})
const message = ref('')
const idEnEdition = ref(null)

function formulaireVide() {
  return { nom: '', description: '', effet_courage: 0, contient_cle: false, est_sortie: false }
}
const form = ref(formulaireVide())

async function charger() {
  salles.value = await listerSalles()
}

async function envoyer() {
  erreurs.value = {}
  message.value = ''
  try {
    if (idEnEdition.value) {
      await modifierSalle(idEnEdition.value, form.value)
    } else {
      await creerSalle(form.value)
    }
    annuler()
    await charger()
  } catch (e) {
    if (e.response?.status === 403) {
      message.value = "Action réservée aux administrateurs."
    } else {
      erreurs.value = e.response?.data?.erreurs ?? {}
      message.value = e.response?.data?.erreur ?? ''
    }
  }
}

function modifier(salle) {
  idEnEdition.value = salle.id
  form.value = {
    nom: salle.nom,
    description: salle.description,
    effet_courage: salle.effet_courage,
    contient_cle: Boolean(salle.contient_cle),
    est_sortie: Boolean(salle.est_sortie),
  }
}

function annuler() {
  idEnEdition.value = null
  form.value = formulaireVide()
}

async function supprimer(salle) {
  message.value = ''
  try {
    await supprimerSalle(salle.id)
    await charger()
  } catch (e) {
    message.value = e.response?.data?.erreur ?? 'Suppression impossible.'
  }
}

onMounted(charger)
</script>

<template>
  <h1>Gestion du manoir</h1>

  <form @submit.prevent="envoyer">
    <h2>{{ idEnEdition ? 'Modifier la salle' : 'Nouvelle salle' }}</h2>
    <input v-model="form.nom" placeholder="Nom" />
    <span v-if="erreurs.nom">{{ erreurs.nom }}</span>
    <textarea v-model="form.description" placeholder="Description" rows="4"></textarea>
    <span v-if="erreurs.description">{{ erreurs.description }}</span>
    <input v-model.number="form.effet_courage" type="number" placeholder="Effet sur le courage" />
    <span v-if="erreurs.effet_courage">{{ erreurs.effet_courage }}</span>
    <label><input v-model="form.contient_cle" type="checkbox" /> Contient la clé</label>
    <label><input v-model="form.est_sortie" type="checkbox" /> Est la sortie</label>
    <button type="submit">{{ idEnEdition ? 'Enregistrer' : 'Ajouter' }}</button>
    <button v-if="idEnEdition" type="button" @click="annuler">Annuler</button>
  </form>
  <p v-if="message">{{ message }}</p>

  <CarteSalle v-for="salle in salles" :key="salle.id" :salle="salle">
    <button @click="modifier(salle)">Modifier</button>
    <button @click="supprimer(salle)">Supprimer</button>
  </CarteSalle>
</template>

<style scoped>
input:not([type='checkbox']),
textarea {
  width: 500px;
  max-width: 100%;
  box-sizing: border-box;
  margin: 4px;
  padding: 10px;
  font-family: inherit;
  font-size: 1rem;
}
textarea { resize: vertical; }
input[type='number'] {
  width: 80px;
}
</style>