import { Node } from 'reactflow';

export interface WorkflowNodeData {
  name: string;
  description?: string;
  value?: string; // For input nodes
  receivedValue?: string; // For output nodes
  onValueChange?: (value: string) => void; // For input nodes
}

export interface WorkflowNode extends Node {
  type: 'input' | 'output';
  data: WorkflowNodeData;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
}

export interface WorkflowValidation {
  isValid: boolean;
  errors: ValidationError[];
}