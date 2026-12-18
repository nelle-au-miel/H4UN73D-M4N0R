# Proposition : Une maison hantée

## Le projet

Un jeu web où on explore un manoir pièce par pièce pour en sortir avant minuit. Le projet part de zéro : aucun code, aucune base de données ni aucune maquette n'existaient avant ce cours.

- **Interface :** Vue, Vue Router, Axios, JavaScript
- **API :** Node et Express
- **Base de données :** MySQL

Autour de la partie : un compte par personne, l'historique de ses parties et un classement des meilleurs scores.

## Mécanique du jeu

Le joueur commence dans le hall avec 100 de courage et 15 tours avant minuit. Une seule partie peut être en cours à la fois.

### Actions du joueur

| Action | Condition | Effet |
| --- | --- | --- |
| Se déplacer | partie en cours et passage vers la pièce ; clé obligatoire pour la sortie | change de pièce et applique son effet |
| Abandonner | partie en cours | termine la partie |

La clé est ramassée automatiquement en entrant dans sa pièce.

### Système de tours

Chaque déplacement utilise un tour. Le joueur joue seul, à son rythme. Il n'y a pas de temps réel.

### Bonus et malus

- Une pièce hantée retire du courage.
- Une pièce refuge en redonne, jusqu'à 100, à la première visite seulement.
- Chaque tour restant à la victoire vaut 10 points.

### Fonctionnalité distinctive : la pièce piège

Au début de chaque partie, le serveur tire une pièce piège au hasard, autre que le hall et la sortie. Y entrer retire 30 de courage. Le joueur ne la connaît pas d'avance.

### Déroulement et fin

Une partie passe de « en cours » à « terminée », avec un résultat :

- **Victoire :** le joueur atteint la sortie avec la clé, même au dernier tour.
- **Défaite :** le courage tombe à 0, ou le dernier tour est utilisé sans sortir.
- **Abandon :** le joueur arrête la partie.

Score calculé par le serveur : courage restant + tours restants × 10 en cas de victoire, sinon 0.

## Exigences

### Base de données

| Table | Contenu | Liée à |
| --- | --- | --- |
| utilisateurs | courriel, mot de passe haché, rôle | |
| salles | nom, description, effet sur le courage, contient la clé, sortie | |
| passages | départ, arrivée | salles |
| parties | courage, tours, clé, statut, résultat, score | utilisateurs, salles (position, piège) |
| deplacements | numéro de tour, date | parties, salles |

Un script SQL crée les tables (`schema.sql`) et un second ajoute les données de départ (`seed.sql`), soit un manoir de 6 salles. Un script Node crée les comptes de démonstration, parce que les mots de passe doivent être hachés par le code.

### API REST

| Ressource | Routes | Accès |
| --- | --- | --- |
| /api/salles | GET, POST, PUT, DELETE | lecture : tous ; écriture : admin |
| /api/parties | GET (historique), POST, GET /courante, PUT /:id/abandon | propriétaire |
| /api/parties/:id/deplacements | POST | propriétaire |
| /api/classement | GET | connecté |

L'inscription et la connexion sont à part (`/api/inscription` et `/api/connexion`).

- Le serveur valide tout ce que le client envoie et renvoie les erreurs par champ, en JSON.
- Une requête non authentifiée reçoit un 401, une action interdite un 403.
- Il y a un routeur par ressource, et les secrets sont dans un fichier `.env` absent du dépôt.

### Interface

Connexion, inscription, partie, classement, historique, gestion du manoir (admin) et page introuvable. Vue Router donne une adresse à chaque écran. Le composant `CarteSalle` est utilisé dans la partie et dans la gestion du manoir. Les appels à l'API sont réunis dans un seul module. L'interface s'adapte à la personne connectée : le lien d'administration n'apparaît que pour l'admin.

## Application des exigences au jeu

| Exigence | Dans la maison hantée |
| --- | --- |
| Mécanique | actions, tours, bonus et malus, fin de partie |
| Flux | une partie passe de « en cours » à « terminée » |
| Ressources et tables | joueurs, salles, passages, parties, déplacements |
| Validation côté serveur | le serveur vérifie chaque déplacement et calcule le score |
| Les quatre opérations | créer, lire, modifier et supprimer les salles (admin) |
| Autorisation | on ne joue que ses parties (403) ; seul l'admin gère les salles (403) |
| Fonctionnalité distinctive | la pièce piège tirée au hasard |

## Utilisation de l'IA

Elle est déclarée dans le fichier `DECLARATION.md`.