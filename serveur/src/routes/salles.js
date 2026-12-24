import { Router } from 'express';
import { db } from '../db.js';
import { authentifier } from '../middleware/authentifier.js';
import { exigerRole } from '../middleware/exigerRole.js';

const router = Router();

// Vérifie qu'un identifiant reçu est un entier positif, sinon on retourne null
function lireId(valeur) {
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Valide les données d'une salle envoyées par le client
// Retourne un objet d'erreurs par champ : vide si tout est correct
function validerSalle(corps) {
  const erreurs = {};
  if (typeof corps.nom !== 'string' || !corps.nom.trim()) {
    erreurs.nom = 'Le nom est requis.';
  }
  if (typeof corps.description !== 'string' || !corps.description.trim()) {
    erreurs.description = 'La description est requise.';
  }
  // Un nombre entier : négatif pour une pièce hantée, positif pour un refuge
  if (!Number.isInteger(corps.effet_courage) || corps.effet_courage < -50 || corps.effet_courage > 50) {
    erreurs.effet_courage = 'Un nombre entier entre -50 et 50.';
  }
  return erreurs;
}

// Lire : la liste des salles, sans connexion requise
router.get('/', async (req, res) => {
  const [salles] = await db.query('SELECT * FROM salles');
  res.json(salles);
});

// Créer une salle. Les deux middlewares s'exécutent dans l'ordre :
// authentifier (401 si pas connecté), puis exigerRole (403 si pas admin)
router.post('/', authentifier, exigerRole('admin'), async (req, res) => {
  const corps = req.body ?? {};
  const erreurs = validerSalle(corps);
  if (Object.keys(erreurs).length > 0) {
    return res.status(422).json({ erreurs });
  }
    // Les ? protègent contre l'injection SQL : les valeurs ne sont jamais collées au texte de la requête
  const [resultat] = await db.query(
    `INSERT INTO salles (nom, description, effet_courage, contient_cle, est_sortie)
     VALUES (?, ?, ?, ?, ?)`,
    [corps.nom.trim(), corps.description.trim(), corps.effet_courage,
     Boolean(corps.contient_cle), Boolean(corps.est_sortie)]
  );
  // On relit la salle pour renvoyer exactement ce qui est enregistré (201 = créé)
  const [lignes] = await db.query('SELECT * FROM salles WHERE id = ?', [resultat.insertId]);
  res.status(201).json(lignes[0]);
});

// Modifier une salle existante
router.put('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const id = lireId(req.params.id);
  if (id === null) {
    return res.status(400).json({ erreur: 'Identifiant invalide.' });
  }
  const [existantes] = await db.query('SELECT id FROM salles WHERE id = ?', [id]);
  if (existantes.length === 0) {
    return res.status(404).json({ erreur: 'Salle introuvable.' });
  }
  const corps = req.body ?? {};
  const erreurs = validerSalle(corps);
  if (Object.keys(erreurs).length > 0) {
    return res.status(422).json({ erreurs });
  }
  await db.query(
    `UPDATE salles SET nom = ?, description = ?, effet_courage = ?,
       contient_cle = ?, est_sortie = ? WHERE id = ?`,
    [corps.nom.trim(), corps.description.trim(), corps.effet_courage,
     Boolean(corps.contient_cle), Boolean(corps.est_sortie), id]
  );
  const [lignes] = await db.query('SELECT * FROM salles WHERE id = ?', [id]);
  res.json(lignes[0]);
});

// Supprimer une salle
router.delete('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const id = lireId(req.params.id);
  if (id === null) {
    return res.status(400).json({ erreur: 'Identifiant invalide.' });
  }
  try {
    const [resultat] = await db.query('DELETE FROM salles WHERE id = ?', [id]);
    // Aucune ligne supprimée : la salle n'existait pas
    if (resultat.affectedRows === 0) {
      return res.status(404).json({ erreur: 'Salle introuvable.' });
    }
    res.status(204).end();
  } catch (err) {
    // MySQL refuse de supprimer une salle qui est encore utilisée par une partie
    // ou par un passage (clé étrangère) : on répond 409 plutôt qu'une erreur 500
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ erreur: 'Cette salle est utilisée par des parties.' });
    }
    throw err;
  }
});

export default router;