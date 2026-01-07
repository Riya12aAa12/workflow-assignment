import { Workflow } from '../models/Workflow';
import { v4 as uuidv4 } from 'uuid';

class DataStore {
  private workflows: Map<string, Workflow> = new Map();

  async createWorkflow(workflowData: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workflow> {
    const workflow: Workflow = {
      ...workflowData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.workflows.set(workflow.id, workflow);
    return workflow;
  }

  async getWorkflow(id: string): Promise<Workflow | null> {
    return this.workflows.get(id) || null;
  }

  async getAllWorkflows(): Promise<Workflow[]> {
    return Array.from(this.workflows.values()).sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
    );
  }

  async updateWorkflow(id: string, updates: Partial<Omit<Workflow, 'id' | 'createdAt'>>): Promise<Workflow | null> {
    const existingWorkflow = this.workflows.get(id);
    if (!existingWorkflow) {
      return null;
    }

    const updatedWorkflow: Workflow = {
      ...existingWorkflow,
      ...updates,
      id: existingWorkflow.id,
      createdAt: existingWorkflow.createdAt,
      updatedAt: new Date()
    };

    this.workflows.set(id, updatedWorkflow);
    return updatedWorkflow;
  }

  async deleteWorkflow(id: string): Promise<boolean> {
    return this.workflows.delete(id);
  }

  async workflowExists(id: string): Promise<boolean> {
    return this.workflows.has(id);
  }

  // For testing purposes
  clear(): void {
    this.workflows.clear();
  }

  size(): number {
    return this.workflows.size;
  }
}

export const dataStore = new DataStore();