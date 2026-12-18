import { Router } from 'express';
import { db } from '../db.js';
import { authentifier } from '../middleware/authentifier.js';

const router = Router();

router.get('/', authentifier, async (req, res) => {
  const [lignes] = await db.query(
    `SELECT u.courriel, MAX(p.score) AS meilleur_score, COUNT(*) AS victoires
     FROM parties p JOIN utilisateurs u ON u.id = p.utilisateur_id
     WHERE p.resultat = 'victoire'
     GROUP BY u.id, u.courriel
     ORDER BY meilleur_score DESC
     LIMIT 10`
  );
  res.json(lignes);
});

export default router;