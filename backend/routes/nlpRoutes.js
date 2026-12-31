import express from 'express';
import { standardizeVoiceListing } from '../controllers/nlpController.js';

const router = express.Router();

router.post('/standardize', standardizeVoiceListing);

export default router;
