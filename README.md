# H4UN73D M4N0R

Jeu web où tu explore un manoir, trouve la clé et sors en 15 tours
sans perdre tout ton courage. Une pièce piège est tirée au hasard à chaque partie.

## Installation
1. Démarrer MySQL (XAMPP) et importer `serveur/sql/schema.sql`, puis `serveur/sql/seed.sql`.
2. Dans `serveur/` : copier `.env.exemple` en `.env` et le remplir.
3. Dans `serveur/` : `npm install`, puis `node scripts/creer-comptes.js`, puis `node index.js`.
4. Dans `client/` : `npm install`, puis `npm run dev`.
5. Ouvrir http://localhost:5173

## Comptes de démonstration
- Joueur : joueur@exemple.com / motdepasse123
- Admin : admin@exemple.com / motdepasse123