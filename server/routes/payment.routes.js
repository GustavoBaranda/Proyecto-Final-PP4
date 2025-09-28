import express from 'express';
import {
  actualizarEstado,
  createOrder,
  createOrderDB,
  getPedidos,
  receiveWebhook,
  success,
} from '../controllers/payment.controller.js';

const router = express.Router();

// Handle preflight requests for all payment routes
router.options('*', (req, res) => {
  res.status(200).end();
});

router.post('/create-order', createOrder);
router.post('/create-order-db', createOrderDB);
router.get('/create-order-db', getPedidos);
router.patch('/create-order-db/:id', actualizarEstado);
router.get('/success', success);

router.get('/failure', (req, res) => res.json({ message: 'Failure' }));

router.get('/pending', (req, res) => res.json({ message: 'Pending' }));

router.post('/webhook', receiveWebhook);

export default router;
