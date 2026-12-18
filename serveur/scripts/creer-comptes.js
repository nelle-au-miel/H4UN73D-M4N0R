import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from '../src/db.js';

const comptes = [
  { courriel: 'admin@exemple.com', motDePasse: 'motdepasse123', role: 'admin' },
  { courriel: 'joueur@exemple.com', motDePasse: 'motdepasse123', role: 'joueur' },
];

for (const compte of comptes) {
  const hache = await bcrypt.hash(compte.motDePasse, 12);
  await db.query(
    `INSERT INTO utilisateurs (courriel, mot_de_passe_hache, role) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE mot_de_passe_hache = VALUES(mot_de_passe_hache), role = VALUES(role)`,
    [compte.courriel, hache, compte.role]
  );
  console.log(`Compte prêt : ${compte.courriel} (${compte.role})`);
}

await db.end();