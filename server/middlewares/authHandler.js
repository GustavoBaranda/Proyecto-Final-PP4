import { createAppError } from '../utils/createAppError.js';
import { verifyToken } from '../utils/jwt.js';

export function authMiddleware(allowedRoles = ['user']) {
  return async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) throw createAppError(401, 'Authorization denied', 'auth');

    const decoded = await verifyToken(token);
    req.user = decoded;

    if (!allowedRoles.includes(decoded.role))
      throw createAppError(403, 'Insufficient permissions', 'auth');

    next();
  };
}

// Middleware específico para verificar que el usuario sea ADMIN
export function adminMiddleware(req, res, next) {
  return authMiddleware(['ADMIN'])(req, res, next);
}
