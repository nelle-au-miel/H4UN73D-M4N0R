import { Router } from 'express';
import { db } from '../db.js';
import { authentifier } from '../middleware/authentifier.js';

const router = Router();
const SALLE_DEPART = 1; // le Hall

async function partieEnCours(utilisateurId) {
  const [lignes] = await db.query(
    `SELECT id, salle_id, courage, tours_restants, a_la_cle, statut
     FROM parties WHERE utilisateur_id = ? AND statut = 'en_cours'`,
    [utilisateurId]
  );
  return lignes[0] ?? null;
}

// Démarrer une partie
router.post('/', authentifier, async (req, res) => {
  if (await partieEnCours(req.utilisateur.id)) {
    return res.status(409).json({ erreur: 'Tu as déjà une partie en cours.' });
  }

  // La pièce piège : une salle au hasard, ni le hall ni la sortie
  const [candidates] = await db.query(
    'SELECT id FROM salles WHERE id <> ? AND est_sortie = FALSE',
    [SALLE_DEPART]
  );
  const piege = candidates[Math.floor(Math.random() * candidates.length)];

  await db.query(
    'INSERT INTO parties (utilisateur_id, salle_id, salle_piege_id) VALUES (?, ?, ?)',
    [req.utilisateur.id, SALLE_DEPART, piege.id]
  );

  res.status(201).json(await partieEnCours(req.utilisateur.id));
});

// Voir sa partie en cours, avec la salle et les portes
router.get('/courante', authentifier, async (req, res) => {
  const partie = await partieEnCours(req.utilisateur.id);
  if (!partie) {
    return res.status(404).json({ erreur: 'Aucune partie en cours.' });
  }

  const [salles] = await db.query('SELECT * FROM salles WHERE id = ?', [partie.salle_id]);
  const [sorties] = await db.query(
    `SELECT s.id, s.nom FROM passages p
     JOIN salles s ON s.id = p.arrivee_id
     WHERE p.depart_id = ?`,
    [partie.salle_id]
  );

  res.json({ ...partie, salle: salles[0], sorties });
});

export default router;