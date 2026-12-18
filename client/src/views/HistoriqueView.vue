<script setup>
import { ref, onMounted } from 'vue'
import { historique } from '../api.js'

const parties = ref([])
onMounted(async () => {
  parties.value = await historique()
})
</script>

<template>
  <h1>Mes parties</h1>
  <p v-if="parties.length === 0">Aucune partie terminée.</p>
  <ul v-else>
    <li v-for="p in parties" :key="p.id">
      {{ new Date(p.cree_le).toLocaleString('fr-CA') }} :
      {{ p.resultat }}, score {{ p.score }}
    </li>
  </ul>
</template>