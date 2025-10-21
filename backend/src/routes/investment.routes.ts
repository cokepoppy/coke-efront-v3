import { Router } from 'express';
import investmentController from '../controllers/InvestmentController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/investments - Get all investments
router.get('/', investmentController.getInvestments.bind(investmentController));

// GET /api/investments/:id - Get investment by ID
router.get('/:id', investmentController.getInvestment.bind(investmentController));

// POST /api/investments - Create new investment
router.post('/', investmentController.createInvestment.bind(investmentController));

// PUT /api/investments/:id - Update investment
router.put('/:id', investmentController.updateInvestment.bind(investmentController));

// DELETE /api/investments/:id - Delete investment
router.delete('/:id', investmentController.deleteInvestment.bind(investmentController));

export default router;
