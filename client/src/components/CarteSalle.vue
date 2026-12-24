<script setup>
defineProps({
  salle: { type: Object, required: true },
})
</script>

<template>
  <div class="carte">
    <h3>{{ salle.nom }}</h3>
    <p>{{ salle.description }}</p>

    <div class="infos">
      <span>Effet sur le courage : {{ salle.effet_courage }}</span>
      <span v-if="salle.contient_cle">🔑 Clé</span>
      <span v-if="salle.est_sortie">🚪 Sortie</span>
    </div>

    <div v-if="$slots.default" class="actions">
      <slot />
    </div>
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
.infos {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 24px;
  font-size: .9rem;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
}
</style>