import { dataStore } from '../dataStore';
import { Workflow } from '../../models/Workflow';

describe('DataStore', () => {
  beforeEach(() => {
    dataStore.clear();
  });

  const mockWorkflowData = {
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes: [
      {
        id: 'input1',
        type: 'input' as const,
        position: { x: 0, y: 0 },
        data: { name: 'Input Node' }
      }
    ],
    edges: []
  };

  describe('createWorkflow', () => {
    it('should create a workflow with generated id and timestamps', async () => {
      const workflow = await dataStore.createWorkflow(mockWorkflowData);

      expect(workflow.id).toBeDefined();
      expect(workflow.name).toBe(mockWorkflowData.name);
      expect(workflow.createdAt).toBeInstanceOf(Date);
      expect(workflow.updatedAt).toBeInstanceOf(Date);
    });

    it('should store the workflow', async () => {
      const workflow = await dataStore.createWorkflow(mockWorkflowData);
      const retrieved = await dataStore.getWorkflow(workflow.id);

      expect(retrieved).toEqual(workflow);
    });
  });

  describe('getWorkflow', () => {
    it('should return null for non-existent workflow', async () => {
      const result = await dataStore.getWorkflow('non-existent-id');
      expect(result).toBeNull();
    });

    it('should return the correct workflow', async () => {
      const workflow = await dataStore.createWorkflow(mockWorkflowData);
      const retrieved = await dataStore.getWorkflow(workflow.id);

      expect(retrieved).toEqual(workflow);
    });
  });

  describe('getAllWorkflows', () => {
    it('should return empty array when no workflows exist', async () => {
      const workflows = await dataStore.getAllWorkflows();
      expect(workflows).toEqual([]);
    });

    it('should return all workflows sorted by updatedAt desc', async () => {
      const workflow1 = await dataStore.createWorkflow({ ...mockWorkflowData, name: 'First' });
      
      // Wait a bit to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const workflow2 = await dataStore.createWorkflow({ ...mockWorkflowData, name: 'Second' });

      const workflows = await dataStore.getAllWorkflows();

      expect(workflows).toHaveLength(2);
      expect(workflows[0].name).toBe('Second'); // Most recent first
      expect(workflows[1].name).toBe('First');
    });
  });

  describe('updateWorkflow', () => {
    it('should update existing workflow', async () => {
      const workflow = await dataStore.createWorkflow(mockWorkflowData);
      const updates = { name: 'Updated Name' };

      const updated = await dataStore.updateWorkflow(workflow.id, updates);

      expect(updated).not.toBeNull();
      expect(updated!.name).toBe('Updated Name');
      expect(updated!.updatedAt.getTime()).toBeGreaterThan(workflow.updatedAt.getTime());
    });

    it('should return null for non-existent workflow', async () => {
      const result = await dataStore.updateWorkflow('non-existent-id', { name: 'New Name' });
      expect(result).toBeNull();
    });
  });

  describe('deleteWorkflow', () => {
    it('should delete existing workflow', async () => {
      const workflow = await dataStore.createWorkflow(mockWorkflowData);
      
      const deleted = await dataStore.deleteWorkflow(workflow.id);
      expect(deleted).toBe(true);

      const retrieved = await dataStore.getWorkflow(workflow.id);
      expect(retrieved).toBeNull();
    });

    it('should return false for non-existent workflow', async () => {
      const result = await dataStore.deleteWorkflow('non-existent-id');
      expect(result).toBe(false);
    });
  });

  describe('workflowExists', () => {
    it('should return true for existing workflow', async () => {
      const workflow = await dataStore.createWorkflow(mockWorkflowData);
      const exists = await dataStore.workflowExists(workflow.id);
      expect(exists).toBe(true);
    });

    it('should return false for non-existent workflow', async () => {
      const exists = await dataStore.workflowExists('non-existent-id');
      expect(exists).toBe(false);
    });
  });
});