import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkflowNodeData {
  name: string;
  description?: string;
  value?: string;
  receivedValue?: string;
}

export interface IWorkflowNode {
  id: string;
  type: 'input' | 'output';
  position: {
    x: number;
    y: number;
  };
  data: IWorkflowNodeData;
}

export interface IWorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface IWorkflow extends Document {
  name: string;
  description?: string;
  nodes: IWorkflowNode[];
  edges: IWorkflowEdge[];
  createdAt: Date;
  updatedAt: Date;
}

const WorkflowNodeDataSchema = new Schema({
  name: { type: String, required: true, maxlength: 100 },
  description: { type: String, maxlength: 500 },
  value: { type: String },
  receivedValue: { type: String }
}, { _id: false });

const WorkflowNodeSchema = new Schema({
  id: { type: String, required: true },
  type: { type: String, required: true, enum: ['input', 'output'] },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  data: { type: WorkflowNodeDataSchema, required: true }
}, { _id: false });

const WorkflowEdgeSchema = new Schema({
  id: { type: String, required: true },
  source: { type: String, required: true },
  target: { type: String, required: true },
  sourceHandle: { type: String },
  targetHandle: { type: String }
}, { _id: false });

const WorkflowSchema = new Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true,
    minlength: 1,
    maxlength: 100 
  },
  description: { 
    type: String, 
    trim: true,
    maxlength: 500 
  },
  nodes: { 
    type: [WorkflowNodeSchema], 
    required: true,
    validate: {
      validator: function(nodes: IWorkflowNode[]) {
        return nodes.length > 0;
      },
      message: 'Workflow must have at least one node'
    }
  },
  edges: { 
    type: [WorkflowEdgeSchema], 
    required: true,
    default: []
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret: any) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better performance
WorkflowSchema.index({ name: 1 });
WorkflowSchema.index({ createdAt: -1 });
WorkflowSchema.index({ updatedAt: -1 });

// Pre-save validation
WorkflowSchema.pre('save', function() {
  // Validate that there's at least one input and one output node
  const inputNodes = this.nodes.filter(node => node.type === 'input');
  const outputNodes = this.nodes.filter(node => node.type === 'output');
  
  if (inputNodes.length === 0) {
    throw new Error('Workflow must have at least one Input node');
  }
  
  if (outputNodes.length === 0) {
    throw new Error('Workflow must have at least one Output node');
  }
});

export const WorkflowModel = mongoose.model<IWorkflow>('Workflow', WorkflowSchema);