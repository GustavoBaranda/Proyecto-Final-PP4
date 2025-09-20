import express from 'express';
import cors from "cors";
import morgan from 'morgan';
import routes from './routes/index.js';
import { PORT }  from './routes/config.js';

const app = express();

// permite solo tu frontend en producción o localhost en desarrollo
const allowedOrigin = process.env.NODE_ENV === 'production'
  ? 'https://proyecto-final-pp-4.vercel.app'
  : 'http://localhost:5173'; 

app.use(cors({
  origin: allowedOrigin,
  methods: ['GET','POST','OPTIONS','PUT','DELETE'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true // si necesitas enviar cookies
}));

// Middlewares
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