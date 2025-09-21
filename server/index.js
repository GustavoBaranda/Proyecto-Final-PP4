import express from 'express';
import cors from "cors";
import morgan from 'morgan';
import routes from './routes/index.js';
import { PORT }  from './routes/config.js';
import { corsConfig } from './config/cors/cors.js';

const app = express(); 

// Middlewares
app.use(cors(corsConfig)); // permitir peticiones desde el cliente (ajusta origen si quieres restringir)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Monta todas las rutas definidas en server/routes/index.js
app.use('/api', routes);  // Cambia de '/' a '/api'

// Ruta raíz informativa
app.get('/', (req, res) => res.send('Proyecto final PP4 - API'));

// Arranca servidor
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

export default app;
/* 
if (process.env.NODE_ENV === 'production') {

} */