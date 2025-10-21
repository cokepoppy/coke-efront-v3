import { Router } from 'express';
import fundController from '../controllers/FundController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/funds - Get all funds
router.get('/', fundController.getFunds.bind(fundController));

// GET /api/funds/:id - Get fund by ID
router.get('/:id', fundController.getFund.bind(fundController));

// POST /api/funds - Create new fund
router.post('/', fundController.createFund.bind(fundController));

// PUT /api/funds/:id - Update fund
router.put('/:id', fundController.updateFund.bind(fundController));

// DELETE /api/funds/:id - Delete fund
router.delete('/:id', fundController.deleteFund.bind(fundController));

export default router;
