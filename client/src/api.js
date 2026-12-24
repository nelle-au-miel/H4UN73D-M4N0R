import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// S'exécute avant chaque appel : ajoute le jeton de connexion, s'il existe,
// dans l'en-tête Authorization (le serveur le lit dans middleware/authentifier.js)
api.interceptors.request.use((config) => {
  const jeton = localStorage.getItem('jeton')
  if (jeton) config.headers.Authorization = `Bearer ${jeton}`
  return config
})

// ----- Comptes -----

export async function connexion(courriel, motDePasse) {
  const reponse = await api.post('/connexion', { courriel, motDePasse })
  return reponse.data
}

export async function inscription(courriel, motDePasse) {
  const reponse = await api.post('/inscription', { courriel, motDePasse })
  return reponse.data
}

// ----- Parties -----

export async function creerPartie() {
  const reponse = await api.post('/parties')
  return reponse.data
}

// Rend la partie en cours (ou une erreur 404 s'il n'y en a pas)
export async function partieCourante() {
  const reponse = await api.get('/parties/courante')
  return reponse.data
}

// Un déplacement : le serveur vérifie le coup et calcule le résultat
export async function seDeplacer(partieId, salleId) {
  const reponse = await api.post(`/parties/${partieId}/deplacements`, { salle_id: salleId })
  return reponse.data
}

export async function abandonner(partieId) {
  const reponse = await api.put(`/parties/${partieId}/abandon`)
  return reponse.data
}

// Les parties terminées du joueur connecté
export async function historique() {
  const reponse = await api.get('/parties')
  return reponse.data
}

export async function classement() {
  const reponse = await api.get('/classement')
  return reponse.data
}

// ----- Salles (les quatre opérations ; l'écriture est réservée à l'admin) -----

export async function listerSalles() {
  const reponse = await api.get('/salles')
  return reponse.data
}

export async function creerSalle(salle) {
  const reponse = await api.post('/salles', salle)
  return reponse.data
}

export async function modifierSalle(id, salle) {
  const reponse = await api.put(`/salles/${id}`, salle)
  return reponse.data
}

// Le serveur répond 204 (aucun contenu) : il n'y a rien à renvoyer
export async function supprimerSalle(id) {
  await api.delete(`/salles/${id}`)
}