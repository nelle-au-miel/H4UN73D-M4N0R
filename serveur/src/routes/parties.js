import { Router } from 'express';
import { db } from '../db.js';
import { authentifier } from '../middleware/authentifier.js';

const router = Router();
const SALLE_DEPART = 1; // le Hall

function lireId(valeur) {
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Trouve la partie, et vérifie qu'elle est à toi et en cours
async function trouverPartie(req, res) {
  const id = lireId(req.params.id);
  if (id === null) {
    res.status(400).json({ erreur: 'Identifiant invalide.' });
    return null;
  }
  const [lignes] = await db.query('SELECT * FROM parties WHERE id = ?', [id]);
  const partie = lignes[0];
  if (!partie) {
    res.status(404).json({ erreur: 'Partie introuvable.' });
    return null;
  }
  if (partie.utilisateur_id !== req.utilisateur.id) {
    res.status(403).json({ erreur: "Ce n'est pas ta partie." });
    return null;
  }
  if (partie.statut !== 'en_cours') {
    res.status(409).json({ erreur: 'Cette partie est terminée.' });
    return null;
  }
  return partie;
}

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

// Se déplacer dans une salle voisine
router.post('/:id/deplacements', authentifier, async (req, res) => {
  const partie = await trouverPartie(req, res);
  if (!partie) return;

  // 1. Validation de ce que le client envoie
  const salleId = lireId(req.body?.salle_id);
  if (salleId === null) {
    return res.status(422).json({ erreurs: { salle_id: 'Une salle est requise.' } });
  }
  const [passages] = await db.query(
    'SELECT id FROM passages WHERE depart_id = ? AND arrivee_id = ?',
    [partie.salle_id, salleId]
  );
  if (passages.length === 0) {
    return res.status(422).json({ erreurs: { salle_id: 'Aucun passage vers cette salle.' } });
  }

  const [salles] = await db.query('SELECT * FROM salles WHERE id = ?', [salleId]);
  const salle = salles[0];
  if (salle.est_sortie && !partie.a_la_cle) {
    return res.status(422).json({ erreurs: { salle_id: 'La porte est verrouillée : il te faut la clé.' } });
  }

  // 2. Effet sur le courage : le refuge ne soigne qu'à la première visite
  let effet = salle.effet_courage;
  if (effet > 0) {
    const [visites] = await db.query(
      'SELECT id FROM deplacements WHERE partie_id = ? AND salle_id = ?',
      [partie.id, salleId]
    );
    if (visites.length > 0) effet = 0;
  }
  if (salleId === partie.salle_piege_id) effet -= 30;

  const courage = Math.min(100, Math.max(0, partie.courage + effet));
  const tours = partie.tours_restants - 1;
  const aLaCle = Boolean(partie.a_la_cle) || Boolean(salle.contient_cle);

  // 3. La partie est-elle finie ? Le serveur décide, et calcule le score.
  let resultat = null;
  if (salle.est_sortie && aLaCle) resultat = 'victoire';
  else if (courage === 0 || tours === 0) resultat = 'defaite';

  let score = null;
  if (resultat === 'victoire') score = courage + tours * 10;
  else if (resultat) score = 0;

  // 4. Enregistrer
  await db.query(
    `UPDATE parties SET salle_id = ?, courage = ?, tours_restants = ?, a_la_cle = ?,
       statut = ?, resultat = ?, score = ? WHERE id = ?`,
    [salleId, courage, tours, aLaCle, resultat ? 'terminee' : 'en_cours', resultat, score, partie.id]
  );
  await db.query(
    'INSERT INTO deplacements (partie_id, salle_id, tour) VALUES (?, ?, ?)',
    [partie.id, salleId, 15 - tours]
  );

  res.status(201).json({
    salle: { id: salle.id, nom: salle.nom, description: salle.description },
    effet_courage: effet,
    courage,
    tours_restants: tours,
    a_la_cle: aLaCle,
    statut: resultat ? 'terminee' : 'en_cours',
    resultat,
    score,
  });
});

// Abandonner
router.put('/:id/abandon', authentifier, async (req, res) => {
  const partie = await trouverPartie(req, res);
  if (!partie) return;

  await db.query(
    "UPDATE parties SET statut = 'terminee', resultat = 'abandon', score = 0 WHERE id = ?",
    [partie.id]
  );
  res.json({ statut: 'terminee', resultat: 'abandon', score: 0 });
});

router.get('/', authentifier, async (req, res) => {
  const [lignes] = await db.query(
    `SELECT id, resultat, score, courage, tours_restants, cree_le
     FROM parties WHERE utilisateur_id = ? AND statut = 'terminee'
     ORDER BY cree_le DESC`,
    [req.utilisateur.id]
  );
  res.json(lignes);
});

export default router;