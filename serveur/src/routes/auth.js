import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const router = Router();

function creerJeton(utilisateur) {
  return jwt.sign(
    { id: utilisateur.id, role: utilisateur.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
}

router.post('/inscription', async (req, res) => {
  const { courriel, motDePasse } = req.body ?? {};

  const erreurs = {};
  if (typeof courriel !== 'string' || !courriel.includes('@')) {
    erreurs.courriel = 'Courriel invalide.';
  }
  if (typeof motDePasse !== 'string' || motDePasse.length < 8) {
    erreurs.motDePasse = 'Au moins 8 caractères.';
  }
  if (Object.keys(erreurs).length > 0) {
    return res.status(422).json({ erreurs });
  }

  const [existants] = await db.query(
    'SELECT id FROM utilisateurs WHERE courriel = ?', [courriel]
  );
  if (existants.length > 0) {
    return res.status(409).json({ erreurs: { courriel: 'Déjà utilisé.' } });
  }

  const hache = await bcrypt.hash(motDePasse, 12);
  const [resultat] = await db.query(
    'INSERT INTO utilisateurs (courriel, mot_de_passe_hache) VALUES (?, ?)',
    [courriel, hache]
  );

  const utilisateur = { id: resultat.insertId, courriel, role: 'joueur' };
  res.status(201).json({ jeton: creerJeton(utilisateur), utilisateur });
});

router.post('/connexion', async (req, res) => {
  const { courriel, motDePasse } = req.body ?? {};

  const [lignes] = await db.query(
    'SELECT * FROM utilisateurs WHERE courriel = ?', [courriel]
  );
  const utilisateur = lignes[0];
  const bon = utilisateur
    && await bcrypt.compare(String(motDePasse), utilisateur.mot_de_passe_hache);

  if (!bon) {
    return res.status(401).json({ erreur: 'Courriel ou mot de passe invalide.' });
  }

  res.json({
    jeton: creerJeton(utilisateur),
    utilisateur: { id: utilisateur.id, courriel: utilisateur.courriel, role: utilisateur.role },
  });
});

export default router;