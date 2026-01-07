import { WorkflowNode, WorkflowEdge } from '../models/Workflow';

export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
}

export interface WorkflowValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export const validateWorkflowLogic = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): WorkflowValidationResult => {
  const errors: ValidationError[] = [];

  // Check if there's at least one input node
  const inputNodes = nodes.filter(node => node.type === 'input');
  if (inputNodes.length === 0) {
    errors.push({
      type: 'error',
      message: 'Workflow must have at least one Input node'
    });
  }

  // Check if there's at least one output node
  const outputNodes = nodes.filter(node => node.type === 'output');
  if (outputNodes.length === 0) {
    errors.push({
      type: 'error',
      message: 'Workflow must have at least one Output node'
    });
  }

  // Check if all nodes are connected
  const connectedNodeIds = new Set<string>();
  edges.forEach(edge => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });

  const unconnectedNodes = nodes.filter(node => !connectedNodeIds.has(node.id));
  if (unconnectedNodes.length > 0) {
    errors.push({
      type: 'error',
      message: `${unconnectedNodes.length} node(s) are not connected`
    });
  }

  // Check for circular connections
  const hasCircularConnection = checkForCircularConnections(nodes, edges);
  if (hasCircularConnection) {
    errors.push({
      type: 'error',
      message: 'Circular connections are not allowed'
    });
  }

  // Validate edge connections (input -> output only)
  const invalidEdges = edges.filter(edge => {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);
    return !(sourceNode?.type === 'input' && targetNode?.type === 'output');
  });

  if (invalidEdges.length > 0) {
    errors.push({
      type: 'error',
      message: 'Invalid connections detected. Only Input nodes can connect to Output nodes'
    });
  }

  return {
    isValid: errors.filter(e => e.type === 'error').length === 0,
    errors
  };
};

const checkForCircularConnections = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): boolean => {
  // Build adjacency list
  const adjacencyList: { [key: string]: string[] } = {};
  nodes.forEach(node => {
    adjacencyList[node.id] = [];
  });

  edges.forEach(edge => {
    if (adjacencyList[edge.source]) {
      adjacencyList[edge.source].push(edge.target);
    }
  });

  // DFS to detect cycles
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  const hasCycleDFS = (nodeId: string): boolean => {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    const neighbors = adjacencyList[nodeId] || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (hasCycleDFS(neighbor)) {
          return true;
        }
      } else if (recursionStack.has(neighbor)) {
        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  };

  for (const nodeId of Object.keys(adjacencyList)) {
    if (!visited.has(nodeId)) {
      if (hasCycleDFS(nodeId)) {
        return true;
      }
    }
  }

  return false;
};