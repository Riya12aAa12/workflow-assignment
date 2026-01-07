import { Router } from 'express';
import { WorkflowController } from '../controllers/workflowController';
import { validateRequest, validateParams } from '../middleware/validation';
import { 
  createWorkflowSchema, 
  updateWorkflowSchema, 
  workflowIdSchema 
} from '../utils/validation';

const router = Router();
const workflowController = new WorkflowController();

// GET /api/workflows/stats - Get workflow statistics
router.get('/stats', workflowController.getWorkflowStats.bind(workflowController));

// GET /api/workflows - Get all workflows
router.get('/', workflowController.getWorkflows.bind(workflowController));

// POST /api/workflows - Create a new workflow
router.post(
  '/',
  validateRequest(createWorkflowSchema),
  workflowController.createWorkflow.bind(workflowController)
);

// GET /api/workflows/:id - Get a specific workflow
router.get(
  '/:id',
  validateParams(workflowIdSchema),
  workflowController.getWorkflow.bind(workflowController)
);

// PUT /api/workflows/:id - Update a workflow
router.put(
  '/:id',
  validateParams(workflowIdSchema),
  validateRequest(updateWorkflowSchema),
  workflowController.updateWorkflow.bind(workflowController)
);

// DELETE /api/workflows/:id - Delete a workflow
router.delete(
  '/:id',
  validateParams(workflowIdSchema),
  workflowController.deleteWorkflow.bind(workflowController)
);

export default router;