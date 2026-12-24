# H4UN73D M4N0R
Jeu web où tu explore un manoir, trouve la clé et sors en 15 tours
sans perdre tout ton courage. Une pièce piège est tirée au hasard à chaque partie.

## Prérequis
- Node.js (version 20 ou plus récente)
- XAMPP, pour MySQL et phpMyAdmin

## Installation

**1. La base de données**
1. Dans XAMPP, démarrer **MySQL** (et **Apache**, seulement pour ouvrir phpMyAdmin).
2. Dans phpMyAdmin (http://localhost/phpmyadmin), créer une base nommée `haunted_manor`.
3. Dans cette base, onglet **Importer** : importer `serveur/sql/schema.sql`, puis `serveur/sql/seed.sql`.

**2. Le serveur** (dans le dossier `serveur/`)
1. Copier `.env.exemple` en `.env`.
2. Ouvrir `.env` et changer `JWT_SECRET` par une phrase au hasard.
3. `npm install`
4. `node scripts/creer-comptes.js` (crée les comptes de démonstration)
5. `node index.js` (laisser ce terminal ouvert)

**3. L'interface** (dans le dossier `client/`, dans un deuxième terminal)
1. `npm install`
2. `npm run dev`
3. Ouvrir http://localhost:5173

## Comptes de démonstration
- Joueur : joueur@exemple.com / motdepasse123
- Admin : admin@exemple.com / motdepasse123