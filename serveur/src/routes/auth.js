import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const router = Router();

// Produit le jeton : un texte signé avec le secret du .env
// Il contient l'id et le rôle du joueur, et il expire après 8 heures
// Personne ne peut le modifier sans que la signature devienne invalide
function creerJeton(utilisateur) {
  return jwt.sign(
    { id: utilisateur.id, role: utilisateur.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
}

// Inscription : crée un compte de joueur
router.post('/inscription', async (req, res) => {
  const { courriel, motDePasse } = req.body ?? {};

  // Validation côté serveur : les erreurs sont renvoyées champ par champ (422),
  // pour que le client puisse les afficher sous le bon champ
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

  // Un courriel ne peut servir qu'à un seul compte (409 = conflit)
  const [existants] = await db.query(
    'SELECT id FROM utilisateurs WHERE courriel = ?', [courriel]
  );
  if (existants.length > 0) {
    return res.status(409).json({ erreurs: { courriel: 'Déjà utilisé.' } });
  }

  // On ne garde jamais le mot de passe en clair : seulement son empreinte bcrypt
  const hache = await bcrypt.hash(motDePasse, 12);
  // Le rôle n'est pas fourni : la base met « joueur » par défaut
  // Personne ne peut se donner le rôle admin par l'API
  const [resultat] = await db.query(
    'INSERT INTO utilisateurs (courriel, mot_de_passe_hache) VALUES (?, ?)',
    [courriel, hache]
  );

  const utilisateur = { id: resultat.insertId, courriel, role: 'joueur' };
  // Le joueur est connecté tout de suite après son inscription
  res.status(201).json({ jeton: creerJeton(utilisateur), utilisateur });
});

// Connexion : vérifie le courriel et le mot de passe, puis donne un jeton
router.post('/connexion', async (req, res) => {
  const { courriel, motDePasse } = req.body ?? {};

  const [lignes] = await db.query(
    'SELECT * FROM utilisateurs WHERE courriel = ?', [courriel]
  );
  const utilisateur = lignes[0];
  // bcrypt.compare hache le mot de passe reçu et compare les empreintes
  const bon = utilisateur
    && await bcrypt.compare(String(motDePasse), utilisateur.mot_de_passe_hache);

  // Même message si le courriel est inconnu ou si le mot de passe est faux :
  // on ne révèle pas lequel des deux est mauvais
  if (!bon) {
    return res.status(401).json({ erreur: 'Courriel ou mot de passe invalide.' });
  }

  // On renvoie le jeton et les infos du joueur, jamais l'empreinte du mot de passe
  res.json({
    jeton: creerJeton(utilisateur),
    utilisateur: { id: utilisateur.id, courriel: utilisateur.courriel, role: utilisateur.role },
  });
});

export default router;