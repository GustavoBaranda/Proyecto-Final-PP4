import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import morgan from 'morgan';
import routes from './routes/index.js';
import { PORT } from './routes/config.js';
import { corsHandler } from './middlewares/corsHandler.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { corsConfig } from './config/cors/cors.js';
import { corsOptions } from './config/index.js';

const app = express();

// Middlewares
app.use(corsHandler);   // Configuración unificada de CORS
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Monta todas las rutas definidas en server/routes/index.js
app.use('/api', routes); // Cambia de '/' a '/api'

// Ruta raíz informativa
app.get('/', (req, res) => res.send('Proyecto final PP4 - API'));

// Arranca servidor
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

app.use(errorHandler);

export default app;
/* 
if (process.env.NODE_ENV === 'production') {

} */
