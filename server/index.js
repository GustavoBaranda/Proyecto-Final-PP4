import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mainRoutes from './routes/main.routes.js';
import { PORT } from './routes/config.js';
import { corsHandler } from './middlewares/corsHandler.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { metricsMiddleware, register } from './middlewares/prometheus.js';

const app = express();


// Middlewares
app.use(corsHandler);   // Configuración unificada de CORS
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Middleware para parsear cookies
app.use(morgan('dev'));

app.use(metricsMiddleware)
// Todas las rutas definidas en server/routes/index.js
app.use('/api', mainRoutes);

app.get("/metrics", async(req, res) => {
  try {
    res.set('Content-Type',register.contentType);
    res.end(await register.metrics());
  }catch(err) {
    res.status(500).end(err)
  }
})

// Ruta raíz informativa
app.get('/', (req, res) => res.send('Proyecto final PP4 - API'));

// Arranca servidor
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

app.use(errorHandler);

export default app;
