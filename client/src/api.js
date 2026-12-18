import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Ajoute le jeton à chaque appel, s'il existe
api.interceptors.request.use((config) => {
  const jeton = localStorage.getItem('jeton')
  if (jeton) config.headers.Authorization = `Bearer ${jeton}`
  return config
})

export async function connexion(courriel, motDePasse) {
  const reponse = await api.post('/connexion', { courriel, motDePasse })
  return reponse.data
}

export async function creerPartie() {
  const reponse = await api.post('/parties')
  return reponse.data
}

export async function partieCourante() {
  const reponse = await api.get('/parties/courante')
  return reponse.data
}

export async function seDeplacer(partieId, salleId) {
  const reponse = await api.post(`/parties/${partieId}/deplacements`, { salle_id: salleId })
  return reponse.data
}

export async function abandonner(partieId) {
  const reponse = await api.put(`/parties/${partieId}/abandon`)
  return reponse.data
}

export async function inscription(courriel, motDePasse) {
  const reponse = await api.post('/inscription', { courriel, motDePasse })
  return reponse.data
}

export async function historique() {
  const reponse = await api.get('/parties')
  return reponse.data
}

export async function classement() {
  const reponse = await api.get('/classement')
  return reponse.data
}