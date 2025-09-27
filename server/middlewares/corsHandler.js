import cors from 'cors';
import { corsConfig } from '../config/cors/cors.js';

// Middleware de CORS que usa la configuración unificada
export const corsHandler = cors(corsConfig);
