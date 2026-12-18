export function exigerRole(role) {
  return (req, res, next) => {
    if (req.utilisateur.role !== role) {
      return res.status(403).json({ erreur: 'Action réservée au rôle : ' + role + '.' });
    }
    next();
  };
}