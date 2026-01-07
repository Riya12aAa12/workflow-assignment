import Joi from 'joi';

const nodeDataSchema = Joi.object({
  name: Joi.string().required().min(1).max(100),
  description: Joi.string().optional().max(500),
  value: Joi.string().optional(),
  receivedValue: Joi.string().optional(),
  onValueChange: Joi.function().optional()
}).unknown(true); // Allow additional properties

const nodeSchema = Joi.object({
  id: Joi.string().required(),
  type: Joi.string().valid('input', 'output').required(),
  position: Joi.object({
    x: Joi.number().required(),
    y: Joi.number().required()
  }).required(),
  data: nodeDataSchema.required()
}).unknown(true); // Allow additional React Flow properties

const edgeSchema = Joi.object({
  id: Joi.string().required(),
  source: Joi.string().required(),
  target: Joi.string().required(),
  sourceHandle: Joi.string().optional().allow(null),
  targetHandle: Joi.string().optional().allow(null)
}).unknown(true); // Allow additional React Flow properties

export const createWorkflowSchema = Joi.object({
  name: Joi.string().required().min(1).max(100),
  description: Joi.string().optional().max(500),
  nodes: Joi.array().items(nodeSchema).min(1).required(),
  edges: Joi.array().items(edgeSchema).required()
});

export const updateWorkflowSchema = Joi.object({
  name: Joi.string().optional().min(1).max(100),
  description: Joi.string().optional().max(500),
  nodes: Joi.array().items(nodeSchema).optional(),
  edges: Joi.array().items(edgeSchema).optional()
});

export const workflowIdSchema = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid MongoDB ObjectId format'
  })
});