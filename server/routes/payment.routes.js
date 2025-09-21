import express from 'express';
import { createOrder, receiveWebhook, success } from '../controllers/payment.controller.js';

const router = express.Router();

router.post('/create-order', createOrder);

router.get('/success', success);

router.get('/failure', (req, res) => res.json({ message: "Failure" }));

router.get('/pending', (req, res) => res.json({ message: "Pending" }));

router.post('/webhook', receiveWebhook);

export default router;