-- H4UN73D M4N0R : création des tables
-- Base de donnée : haunted_manor

CREATE DATABASE IF NOT EXISTS haunted_manor CHARACTER SET utf8mb4;
USE haunted_manor;

DROP TABLE IF EXISTS deplacements;
DROP TABLE IF EXISTS parties;
DROP TABLE IF EXISTS passages;
DROP TABLE IF EXISTS salles;
DROP TABLE IF EXISTS utilisateurs;

CREATE TABLE utilisateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  courriel VARCHAR(255) NOT NULL UNIQUE,
  mot_de_passe_hache VARCHAR(255) NOT NULL,
  role ENUM('joueur', 'admin') NOT NULL DEFAULT 'joueur'
);

CREATE TABLE salles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  effet_courage INT NOT NULL DEFAULT 0,   -- négatif : pièce hantée, positif : refuge
  contient_cle BOOLEAN NOT NULL DEFAULT FALSE,
  est_sortie BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE passages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  depart_id INT NOT NULL,
  arrivee_id INT NOT NULL,
  UNIQUE (depart_id, arrivee_id),
  FOREIGN KEY (depart_id) REFERENCES salles(id) ON DELETE CASCADE,
  FOREIGN KEY (arrivee_id) REFERENCES salles(id) ON DELETE CASCADE
);

CREATE TABLE parties (
  id INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT NOT NULL,
  salle_id INT NOT NULL,          -- position actuelle
  salle_piege_id INT NOT NULL,    -- tirée au hasard au début
  courage INT NOT NULL DEFAULT 100,
  tours_restants INT NOT NULL DEFAULT 15,
  a_la_cle BOOLEAN NOT NULL DEFAULT FALSE,
  statut ENUM('en_cours', 'terminee') NOT NULL DEFAULT 'en_cours',
  resultat ENUM('victoire', 'defaite', 'abandon') NULL,
  score INT NULL,
  cree_le TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (salle_id) REFERENCES salles(id),
  FOREIGN KEY (salle_piege_id) REFERENCES salles(id)
);

CREATE TABLE deplacements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partie_id INT NOT NULL,
  salle_id INT NOT NULL,
  tour INT NOT NULL,
  cree_le TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (partie_id) REFERENCES parties(id) ON DELETE CASCADE,
  FOREIGN KEY (salle_id) REFERENCES salles(id)
);
