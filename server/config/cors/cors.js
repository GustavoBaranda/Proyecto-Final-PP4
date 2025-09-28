import dotenv from 'dotenv';
dotenv.config();

// Configuración de CORS basada en variables de entorno
const getAllowedOrigins = () => {
  const origins = [];

  // Agregar URL del frontend desde variable de entorno
  if (process.env.FRONTEND_URL) {
    origins.push(process.env.FRONTEND_URL);
  }

  // Agregar URLs de producción
  origins.push('https://proyecto-final-pp-4.vercel.app');

  origins.push('http://localhost:5173');

  return origins;
};

const allowedOrigins = getAllowedOrigins();

export const corsConfig = {
  origin: function (origin, callback) {
    // Permitir requests sin origin (ej: mobile apps, Postman, etc.)
    if (!origin) {
      return callback(null, true);
    }

    // Permitir orígenes en la lista blanca
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Log para debugging
    console.log(`CORS blocked origin: ${origin}`);
    console.log(`Allowed origins: ${allowedOrigins.join(', ')}`);

    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
  ],
  optionsSuccessStatus: 200, // Para soportar navegadores legacy
  preflightContinue: false,
};
