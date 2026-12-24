export function exigerRole(role) {
  return (req, res, next) => {
    // Le rôle vient du jeton signé : le client ne peut pas le modifier
    if (req.utilisateur.role !== role) {
      return res.status(403).json({ erreur: 'Action réservée au rôle : ' + role + '.' });
    }
    next(); // le rôle correspond : la requête continue vers la route
  };
}