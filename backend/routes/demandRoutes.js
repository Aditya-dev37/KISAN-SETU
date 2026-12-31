import express from 'express';
import { getAllDemands, createDemand, getDemandResponses, respondToDemand, acceptDemandOffer, deleteDemand } from '../controllers/demandController.js';

const router = express.Router();

router.get('/', getAllDemands);
router.post('/', createDemand);
router.get('/responses/:demandId', getDemandResponses);
router.post('/:demandId/respond', respondToDemand);
router.post('/accept-offer', acceptDemandOffer);
router.delete('/:id', deleteDemand);

export default router;
