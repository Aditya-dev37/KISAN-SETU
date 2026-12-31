import express from 'express';
import { getSmartSellRecommendation } from '../controllers/smartSellController.js';

const router = express.Router();

// POST /api/smart-sell/recommend
router.post('/recommend', getSmartSellRecommendation);

export default router;
