import { WorkflowModel, IWorkflow } from '../models/WorkflowModel';
import { CreateWorkflowRequest, UpdateWorkflowRequest } from '../models/Workflow';
import { validateWorkflowLogic } from '../utils/workflowValidation';

export class WorkflowService {
  async createWorkflow(workflowData: CreateWorkflowRequest): Promise<IWorkflow> {
    // Validate workflow logic before saving
    const validation = validateWorkflowLogic(workflowData.nodes, workflowData.edges);
    if (!validation.isValid) {
      const errorMessages = validation.errors.map(e => e.message).join(', ');
      throw new Error(`Workflow validation failed: ${errorMessages}`);
    }

    try {
      const workflow = new WorkflowModel(workflowData);
      const savedWorkflow = await workflow.save();
      return savedWorkflow;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to create workflow: ${error.message}`);
      }
      throw new Error('Failed to create workflow: Unknown error');
    }
  }

  async getWorkflow(id: string): Promise<IWorkflow | null> {
    try {
      const workflow = await WorkflowModel.findById(id);
      return workflow;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to get workflow: ${error.message}`);
      }
      throw new Error('Failed to get workflow: Unknown error');
    }
  }

  async getAllWorkflows(limit: number = 50, skip: number = 0): Promise<{
    workflows: IWorkflow[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const [workflows, total] = await Promise.all([
        WorkflowModel.find()
          .sort({ updatedAt: -1 })
          .limit(limit)
          .skip(skip)
          .exec(),
        WorkflowModel.countDocuments()
      ]);

      return {
        workflows,
        total,
        hasMore: skip + workflows.length < total
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to get workflows: ${error.message}`);
      }
      throw new Error('Failed to get workflows: Unknown error');
    }
  }

  async updateWorkflow(id: string, updates: Partial<UpdateWorkflowRequest>): Promise<IWorkflow | null> {
    try {
      // If nodes and edges are being updated, validate the workflow logic
      if (updates.nodes && updates.edges) {
        const validation = validateWorkflowLogic(updates.nodes, updates.edges);
        if (!validation.isValid) {
          const errorMessages = validation.errors.map(e => e.message).join(', ');
          throw new Error(`Workflow validation failed: ${errorMessages}`);
        }
      }

      const workflow = await WorkflowModel.findByIdAndUpdate(
        id,
        { ...updates, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      return workflow;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to update workflow: ${error.message}`);
      }
      throw new Error('Failed to update workflow: Unknown error');
    }
  }

  async deleteWorkflow(id: string): Promise<boolean> {
    try {
      const result = await WorkflowModel.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to delete workflow: ${error.message}`);
      }
      throw new Error('Failed to delete workflow: Unknown error');
    }
  }

  async workflowExists(id: string): Promise<boolean> {
    try {
      const workflow = await WorkflowModel.findById(id).select('_id');
      return workflow !== null;
    } catch (error) {
      return false;
    }
  }

  async searchWorkflows(query: string, limit: number = 20): Promise<IWorkflow[]> {
    try {
      const workflows = await WorkflowModel.find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } }
        ]
      })
      .sort({ updatedAt: -1 })
      .limit(limit)
      .exec();

      return workflows;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to search workflows: ${error.message}`);
      }
      throw new Error('Failed to search workflows: Unknown error');
    }
  }

  async getWorkflowStats(): Promise<{
    totalWorkflows: number;
    totalNodes: number;
    totalEdges: number;
    avgNodesPerWorkflow: number;
    avgEdgesPerWorkflow: number;
  }> {
    try {
      const stats = await WorkflowModel.aggregate([
        {
          $group: {
            _id: null,
            totalWorkflows: { $sum: 1 },
            totalNodes: { $sum: { $size: '$nodes' } },
            totalEdges: { $sum: { $size: '$edges' } }
          }
        }
      ]);

      if (stats.length === 0) {
        return {
          totalWorkflows: 0,
          totalNodes: 0,
          totalEdges: 0,
          avgNodesPerWorkflow: 0,
          avgEdgesPerWorkflow: 0
        };
      }

      const { totalWorkflows, totalNodes, totalEdges } = stats[0];

      return {
        totalWorkflows,
        totalNodes,
        totalEdges,
        avgNodesPerWorkflow: totalWorkflows > 0 ? Math.round((totalNodes / totalWorkflows) * 100) / 100 : 0,
        avgEdgesPerWorkflow: totalWorkflows > 0 ? Math.round((totalEdges / totalWorkflows) * 100) / 100 : 0
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to get workflow stats: ${error.message}`);
      }
      throw new Error('Failed to get workflow stats: Unknown error');
    }
  }
}

export const workflowService = new WorkflowService();