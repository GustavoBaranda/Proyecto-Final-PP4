import express from 'express';
import morgan from 'morgan';
import routes from './routes/index.js';
import { PORT } from './routes/config.js';
import corsMiddleware from './middeware/middlewareCORS.js';  // Importa el middleware separado

const app = express();

const allowedOrigin = process.env.FRONTEND_URL  
  || (process.env.NODE_ENV === 'production'
      ? 'https://proyecto-final-pp-4.vercel.app'
      : 'http://localhost:5173');

// Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Reemplaza el middleware inline por el separado
app.use(corsMiddleware);  // Aplica el middleware de CORS

// Rutas
app.use('/api', routes);

// Ruta raíz
app.get('/', (req, res) => res.send('Proyecto final PP4 - API'));

// Solo escuchar en local
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
}

export default app;
