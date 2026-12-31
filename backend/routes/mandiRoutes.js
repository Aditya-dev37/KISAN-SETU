import express from 'express';
import { getMandiPrices } from '../controllers/mandiController.js';

const router = express.Router();

router.get('/', getMandiPrices);
router.get('/prices', getMandiPrices);
router.get('/rates', getMandiPrices);

export default router;
