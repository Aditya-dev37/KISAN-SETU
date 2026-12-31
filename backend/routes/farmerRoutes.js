import express from 'express';
import { getFarmerDashboard } from '../controllers/farmerController.js';

const router = express.Router();

router.get('/dashboard', getFarmerDashboard);

export default router;
