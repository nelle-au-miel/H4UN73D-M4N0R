import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  const [salles] = await db.query('SELECT * FROM salles');
  res.json(salles);
});

export default router;