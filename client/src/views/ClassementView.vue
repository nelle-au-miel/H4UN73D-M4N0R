<script setup>
import { ref, onMounted } from 'vue'
import { classement } from '../api.js'

const lignes = ref([])
onMounted(async () => {
  lignes.value = await classement()
})
</script>

<template>
  <h1>Classement</h1>
  <p v-if="lignes.length === 0">Personne n'a encore gagné.</p>
  <table v-else>
    <thead><tr><th>#</th><th>Joueur</th><th>Meilleur score</th><th>Victoires</th></tr></thead>
    <tbody>
      <tr v-for="(ligne, i) in lignes" :key="ligne.courriel">
        <td>{{ i + 1 }}</td>
        <td>{{ ligne.courriel }}</td>
        <td>{{ ligne.meilleur_score }}</td>
        <td>{{ ligne.victoires }}</td>
      </tr>
    </tbody>
  </table>
</template>