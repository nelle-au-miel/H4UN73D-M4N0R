import jwt from 'jsonwebtoken';

export function authentifier(req, res, next) {
  // Le client envoie son jeton dans l'en-tête : Authorization: Bearer <jeton>
  const entete = req.get('Authorization') ?? '';
  const [type, jeton] = entete.split(' ');

  // Pas d'en-tête, ou pas de la forme « Bearer <jeton> » : on ne sait pas qui c'est
  if (type !== 'Bearer' || !jeton) {
    return res.status(401).json({ erreur: 'Connexion requise.' });
  }

  try {
    // Si le jeton est valide, on récupère son contenu : l'id et le rôle du joueur
    req.utilisateur = jwt.verify(jeton, process.env.JWT_SECRET);
    next(); // tout va bien : la requête continue vers la route
  } catch {
    // Mauvais jeton, modifié ou expiré (il dure 8 heures)
    res.status(401).json({ erreur: 'Jeton invalide ou expiré.' });
  }
}