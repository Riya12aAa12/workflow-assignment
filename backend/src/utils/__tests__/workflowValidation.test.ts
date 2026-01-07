import { validateWorkflowLogic } from '../workflowValidation';
import { WorkflowNode, WorkflowEdge } from '../../models/Workflow';

describe('Workflow Validation', () => {
  const createInputNode = (id: string, name: string = 'Input'): WorkflowNode => ({
    id,
    type: 'input',
    position: { x: 0, y: 0 },
    data: { name }
  });

  const createOutputNode = (id: string, name: string = 'Output'): WorkflowNode => ({
    id,
    type: 'output',
    position: { x: 100, y: 0 },
    data: { name }
  });

  const createEdge = (source: string, target: string): WorkflowEdge => ({
    id: `${source}-${target}`,
    source,
    target
  });

  describe('Valid workflows', () => {
    it('should validate a simple input-output workflow', () => {
      const nodes = [
        createInputNode('input1'),
        createOutputNode('output1')
      ];
      const edges = [createEdge('input1', 'output1')];

      const result = validateWorkflowLogic(nodes, edges);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate a workflow with multiple connections', () => {
      const nodes = [
        createInputNode('input1'),
        createInputNode('input2'),
        createOutputNode('output1'),
        createOutputNode('output2')
      ];
      const edges = [
        createEdge('input1', 'output1'),
        createEdge('input2', 'output2')
      ];

      const result = validateWorkflowLogic(nodes, edges);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Invalid workflows', () => {
    it('should fail when no input nodes exist', () => {
      const nodes = [createOutputNode('output1')];
      const edges: WorkflowEdge[] = [];

      const result = validateWorkflowLogic(nodes, edges);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        type: 'error',
        message: 'Workflow must have at least one Input node'
      });
    });

    it('should fail when no output nodes exist', () => {
      const nodes = [createInputNode('input1')];
      const edges: WorkflowEdge[] = [];

      const result = validateWorkflowLogic(nodes, edges);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        type: 'error',
        message: 'Workflow must have at least one Output node'
      });
    });

    it('should fail when nodes are not connected', () => {
      const nodes = [
        createInputNode('input1'),
        createOutputNode('output1')
      ];
      const edges: WorkflowEdge[] = [];

      const result = validateWorkflowLogic(nodes, edges);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        type: 'error',
        message: '2 node(s) are not connected'
      });
    });

    it('should fail when invalid connections exist (output to input)', () => {
      const nodes = [
        createInputNode('input1'),
        createOutputNode('output1')
      ];
      const edges = [createEdge('output1', 'input1')]; // Invalid direction

      const result = validateWorkflowLogic(nodes, edges);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        type: 'error',
        message: 'Invalid connections detected. Only Input nodes can connect to Output nodes'
      });
    });
  });
});