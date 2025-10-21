import { Router } from 'express';
import cashFlowController from '../controllers/CashFlowController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/cashflows - Get all cash flows
router.get('/', cashFlowController.getCashFlows.bind(cashFlowController));

// GET /api/cashflows/summary - Get cash flow summary
router.get('/summary', cashFlowController.getCashFlowSummary.bind(cashFlowController));

// GET /api/cashflows/:id - Get cash flow by ID
router.get('/:id', cashFlowController.getCashFlow.bind(cashFlowController));

// POST /api/cashflows - Create new cash flow
router.post('/', cashFlowController.createCashFlow.bind(cashFlowController));

// PUT /api/cashflows/:id - Update cash flow
router.put('/:id', cashFlowController.updateCashFlow.bind(cashFlowController));

// DELETE /api/cashflows/:id - Delete cash flow
router.delete('/:id', cashFlowController.deleteCashFlow.bind(cashFlowController));

export default router;
