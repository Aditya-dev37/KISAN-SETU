import express from 'express';
import { getMspRates } from '../controllers/mspController.js';

const router = express.Router();

router.get('/', getMspRates);

export default router;
