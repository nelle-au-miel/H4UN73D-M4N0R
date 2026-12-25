-- H4UN73D M4N0R : données de départ (le manoir)
-- Base de donnée : haunted_manor

INSERT INTO salles (id, nom, description, effet_courage, contient_cle, est_sortie) VALUES
  (1, 'Hall', 'Un grand hall poussiéreux. Les portraits semblent te suivre des yeux.', 0, FALSE, FALSE),
  (2, 'Salon', 'Un salon froid. Un fauteuil se balance tout seul.', -10, FALSE, FALSE),
  (3, 'Cuisine', 'Une cuisine tiède qui sent le pain. Tu respires enfin.', 15, FALSE, FALSE),
  (4, 'Bibliothèque', 'Des livres tombent des étagères sans que personne ne les touche.', -15, FALSE, FALSE),
  (5, 'Cave', 'Une cave humide. Une vieille clé brille sur une étagère.', -10, TRUE, FALSE),
  (6, 'Porte de sortie', 'Une lourde porte. Si tu as la clé, tu es libre !', 0, FALSE, TRUE);

-- Chaque passage existe dans les deux sens.
INSERT INTO passages (depart_id, arrivee_id) VALUES
  (1, 2), (2, 1),
  (1, 3), (3, 1),
  (2, 4), (4, 2),
  (3, 5), (5, 3),
  (4, 6), (6, 4);

-- Comptes de démonstration (mot de passe : motdepasse123, haché avec bcrypt)
INSERT INTO utilisateurs (courriel, mot_de_passe_hache, role) VALUES
('admin@exemple.com',  '$2b$12$W.NlZmLBY3BF364cFQxUSOPI1gv4qmXMbmRTpSt5a4lMiZpHG/nSq', 'admin'),
('joueur@exemple.com', '$2b$12$W.NlZmLBY3BF364cFQxUSOPI1gv4qmXMbmRTpSt5a4lMiZpHG/nSq', 'joueur');