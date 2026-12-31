import express from 'express';
import { getPricePredictions, predictCustomPrice } from '../controllers/mlController.js';

const router = express.Router();

router.get('/prediction', getPricePredictions);
router.get('/predict-price', predictCustomPrice);

export default router;
