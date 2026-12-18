import express from 'express';
import sallesRouter from './routes/salles.js';
import authRouter from './routes/auth.js';

const app = express();

app.use(express.json());
app.use('/api/salles', sallesRouter);
app.use('/api', authRouter);

app.use((req, res) => {
  res.status(404).json({ erreur: 'Route introuvable.' });
});

export default app;