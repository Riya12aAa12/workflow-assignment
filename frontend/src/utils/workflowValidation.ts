import { WorkflowNode, WorkflowEdge, WorkflowValidation, ValidationError } from '../types/workflow';

export const validateWorkflow = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): WorkflowValidation => {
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
      message: `${unconnectedNodes.length} node(s) are not connected: ${unconnectedNodes.map(n => n.data.name || n.id).join(', ')}`
    });
  }

  // Check for circular connections (simple check)
  const hasCircularConnection = checkForCircularConnections(nodes, edges);
  if (hasCircularConnection) {
    errors.push({
      type: 'error',
      message: 'Circular connections are not allowed'
    });
  }

  // Check if input nodes have names
  const unnamedInputs = inputNodes.filter(node => !node.data.name?.trim());
  if (unnamedInputs.length > 0) {
    errors.push({
      type: 'warning',
      message: `${unnamedInputs.length} Input node(s) need names`
    });
  }

  // Check if output nodes have names
  const unnamedOutputs = outputNodes.filter(node => !node.data.name?.trim());
  if (unnamedOutputs.length > 0) {
    errors.push({
      type: 'warning',
      message: `${unnamedOutputs.length} Output node(s) need names`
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