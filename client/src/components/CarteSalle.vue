<script setup>
defineProps({
  salle: { type: Object, required: true },
})
</script>

<template>
  <div class="carte">
    <h3>{{ salle.nom }}</h3>
    <p>{{ salle.description }}</p>
    <small>
      Effet sur le courage : {{ salle.effet_courage }}
      <span v-if="salle.contient_cle"> · 🔑 clé</span>
      <span v-if="salle.est_sortie"> · 🚪 sortie</span>
    </small>
    <slot />
  </div>
</template>

<style scoped>
.carte {
  width: min(100%, 520px);
  box-sizing: border-box;
  border: 1px solid #888;
  border-radius: 6px;
  padding: 8px 12px;
  margin: 8px auto;
  background: rgba(0, 0, 0, .35);
}
</style>