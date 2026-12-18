import jwt from 'jsonwebtoken';

export function authentifier(req, res, next) {
  const entete = req.get('Authorization') ?? '';
  const [type, jeton] = entete.split(' ');

  if (type !== 'Bearer' || !jeton) {
    return res.status(401).json({ erreur: 'Connexion requise.' });
  }

  try {
    req.utilisateur = jwt.verify(jeton, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erreur: 'Jeton invalide ou expiré.' });
  }
}