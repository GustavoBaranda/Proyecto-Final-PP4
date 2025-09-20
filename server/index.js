import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { PORT } from './routes/config.js';

const app = express();

const allowedOrigin = process.env.FRONTEND_URL
  || (process.env.NODE_ENV === 'production'
      ? 'https://proyecto-final-pp-4.vercel.app'
      : 'http://localhost:5173');

// Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// CORS global aplicado correctamente
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  // res.header('Access-Control-Allow-Credentials', 'true'); // solo si usás cookies
  if (req.method === 'OPTIONS') return res.sendStatus(204); // preflight
  next();
});

// Rutas
app.use('/api', routes);

// Ruta raíz
app.get('/', (req, res) => res.send('Proyecto final PP4 - API'));

// Solo escuchar en local
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
}

export default app;
