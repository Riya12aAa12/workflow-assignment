import { Request, Response } from 'express';
import { workflowService } from '../services/workflowService';
import { CreateWorkflowRequest, UpdateWorkflowRequest } from '../models/Workflow';

export class WorkflowController {
  async createWorkflow(req: Request, res: Response): Promise<void> {
    try {
      const workflowData: CreateWorkflowRequest = req.body;
      console.log('Received workflow data:', JSON.stringify(workflowData, null, 2));
      
      const workflow = await workflowService.createWorkflow(workflowData);
      
      res.status(201).json({
        success: true,
        data: workflow,
        message: 'Workflow created successfully'
      });
    } catch (error) {
      console.error('Error creating workflow:', error);
      
      if (error instanceof Error && error.message.includes('validation failed')) {
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: error.message
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Internal Server Error',
          message: 'Failed to create workflow'
        });
      }
    }
  }

  async getWorkflows(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const skip = parseInt(req.query.skip as string) || 0;
      const search = req.query.search as string;

      let result;
      
      if (search) {
        const workflows = await workflowService.searchWorkflows(search, limit);
        result = {
          workflows,
          total: workflows.length,
          hasMore: false
        };
      } else {
        result = await workflowService.getAllWorkflows(limit, skip);
      }
      
      res.json({
        success: true,
        data: result.workflows,
        pagination: {
          total: result.total,
          limit,
          skip,
          hasMore: result.hasMore
        }
      });
    } catch (error) {
      console.error('Error fetching workflows:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Failed to fetch workflows'
      });
    }
  }

  async getWorkflow(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const workflow = await workflowService.getWorkflow(id);

      if (!workflow) {
        res.status(404).json({
          success: false,
          error: 'Not Found',
          message: `Workflow with id ${id} does not exist`
        });
        return;
      }

      res.json({
        success: true,
        data: workflow
      });
    } catch (error) {
      console.error('Error fetching workflow:', error);
      
      if (error instanceof Error && error.message.includes('Cast to ObjectId failed')) {
        res.status(400).json({
          success: false,
          error: 'Invalid ID',
          message: 'Invalid workflow ID format'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Internal Server Error',
          message: 'Failed to fetch workflow'
        });
      }
    }
  }

  async updateWorkflow(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updates: Partial<UpdateWorkflowRequest> = req.body;

      const workflow = await workflowService.updateWorkflow(id, updates);

      if (!workflow) {
        res.status(404).json({
          success: false,
          error: 'Not Found',
          message: `Workflow with id ${id} does not exist`
        });
        return;
      }

      res.json({
        success: true,
        data: workflow,
        message: 'Workflow updated successfully'
      });
    } catch (error) {
      console.error('Error updating workflow:', error);
      
      if (error instanceof Error && error.message.includes('validation failed')) {
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: error.message
        });
      } else if (error instanceof Error && error.message.includes('Cast to ObjectId failed')) {
        res.status(400).json({
          success: false,
          error: 'Invalid ID',
          message: 'Invalid workflow ID format'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Internal Server Error',
          message: 'Failed to update workflow'
        });
      }
    }
  }

  async deleteWorkflow(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await workflowService.deleteWorkflow(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Not Found',
          message: `Workflow with id ${id} does not exist`
        });
        return;
      }

      res.json({
        success: true,
        message: 'Workflow deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting workflow:', error);
      
      if (error instanceof Error && error.message.includes('Cast to ObjectId failed')) {
        res.status(400).json({
          success: false,
          error: 'Invalid ID',
          message: 'Invalid workflow ID format'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Internal Server Error',
          message: 'Failed to delete workflow'
        });
      }
    }
  }

  async getWorkflowStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await workflowService.getWorkflowStats();
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching workflow stats:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Failed to fetch workflow statistics'
      });
    }
  }
}