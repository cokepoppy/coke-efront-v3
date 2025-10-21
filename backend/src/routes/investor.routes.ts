import { Router } from 'express';
import investorController from '../controllers/InvestorController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/investors - Get all investors
router.get('/', investorController.getInvestors.bind(investorController));

// GET /api/investors/:id - Get investor by ID
router.get('/:id', investorController.getInvestor.bind(investorController));

// POST /api/investors - Create new investor
router.post('/', investorController.createInvestor.bind(investorController));

// PUT /api/investors/:id - Update investor
router.put('/:id', investorController.updateInvestor.bind(investorController));

// DELETE /api/investors/:id - Delete investor
router.delete('/:id', investorController.deleteInvestor.bind(investorController));

export default router;
