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