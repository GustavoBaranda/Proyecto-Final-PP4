export default function corsMiddleware(req, res, next) {
  const allowedOrigin = process.env.FRONTEND_URL
    || 'https://proyecto-final-pp-4.vercel.app';

  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  // res.setHeader('Access-Control-Allow-Credentials', 'true'); // solo si manejás cookies

  if (req.method === 'OPTIONS') {
    res.status(204).end(); // Responder preflight
    return;
  }
  next();
}
