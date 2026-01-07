import React, { useCallback, useRef, useState, useEffect } from 'react';
import ReactFlow, {
  Node,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  NodeTypes,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  ReactFlowInstance,
  BackgroundVariant,
  ConnectionLineType,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './WorkflowCanvas.css';

import InputNode from './nodes/InputNode';
import OutputNode from './nodes/OutputNode';
import Sidebar from './Sidebar';
import Toolbar from './Toolbar';
import NodeSettingsPanel from './NodeSettingsPanel';
import WorkflowList from './WorkflowList';
import Alert from './Alert';
import ConfirmDialog from './ConfirmDialog';
import InputDialog from './InputDialog';
import { WorkflowNode, WorkflowEdge, WorkflowNodeData } from '../types/workflow';
import { validateWorkflow } from '../utils/workflowValidation';
import { apiService } from '../services/api';
import { v4 as uuidv4 } from 'uuid';

const nodeTypes: NodeTypes = {
  input: InputNode,
  output: OutputNode,
};

const WorkflowCanvas: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showWorkflowList, setShowWorkflowList] = useState(false);
  const [currentWorkflowName, setCurrentWorkflowName] = useState<string | undefined>(undefined);
  const [currentWorkflowId, setCurrentWorkflowId] = useState<string | undefined>(undefined);
  
  // Custom dialog states
  const [alert, setAlert] = useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
  } | null>(null);
  const [inputDialog, setInputDialog] = useState<{
    title: string;
    message: string;
    placeholder?: string;
    defaultValue?: string;
    onConfirm: (value: string) => void;
  } | null>(null);

  const validation = validateWorkflow(nodes as WorkflowNode[], edges as WorkflowEdge[]);

  // Update data flow when edges or node values change
  const updateDataFlow = useCallback(() => {
    const updatedNodes = nodes.map(node => {
      if (node.type === 'output') {
        // Find incoming edges to this output node
        const incomingEdges = edges.filter(edge => edge.target === node.id);
        let receivedValue = 'No input received';

        if (incomingEdges.length > 0) {
          // Get the value from the connected input node
          const sourceEdge = incomingEdges[0]; // Take first connection
          const sourceNode = nodes.find(n => n.id === sourceEdge.source);
          if (sourceNode && sourceNode.type === 'input') {
            receivedValue = sourceNode.data.value || 'Empty input';
          }
        }

        return {
          ...node,
          data: {
            ...node.data,
            receivedValue,
          },
        };
      }
      return node;
    });

    if (JSON.stringify(updatedNodes) !== JSON.stringify(nodes)) {
      setNodes(updatedNodes);
    }
  }, [nodes, edges, setNodes]);

  useEffect(() => {
    updateDataFlow();
  }, [updateDataFlow]);

  const onConnect = useCallback(
    (params: Connection) => {
      // Validate connection: only allow input -> output connections
      const sourceNode = nodes.find(n => n.id === params.source);
      const targetNode = nodes.find(n => n.id === params.target);

      if (sourceNode?.type === 'input' && targetNode?.type === 'output') {
        const newEdge = {
          ...params,
          type: 'smoothstep',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#3b82f6',
          },
          style: {
            stroke: '#3b82f6',
            strokeWidth: 2,
          },
        };
        setEdges((eds) => addEdge(newEdge, eds));
      }
    },
    [nodes, setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type || !reactFlowInstance || !reactFlowBounds) {
        return;
      }

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: WorkflowNode = {
        id: uuidv4(),
        type: type as 'input' | 'output',
        position,
        data: {
          name: type === 'input' ? 'New Input' : 'New Output',
          description: '',
          value: type === 'input' ? '' : undefined,
          onValueChange: type === 'input' ? (value: string) => {
            setNodes((nds) =>
              nds.map((node) =>
                node.id === newNode.id
                  ? { ...node, data: { ...node.data, value } }
                  : node
              )
            );
          } : undefined,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node as WorkflowNode);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const handleUpdateNode = useCallback((nodeId: string, updates: Partial<WorkflowNodeData>) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...updates } }
          : node
      )
    );
  }, [setNodes]);

  const handleSaveWorkflow = useCallback(async () => {
    console.log('Current validation:', validation);
    console.log('Current nodes:', nodes);
    console.log('Current edges:', edges);
    
    if (!validation.isValid) {
      setAlert({
        type: 'error',
        title: 'Cannot Save Workflow',
        message: `Please fix the following issues: ${validation.errors.map(e => e.message).join(', ')}`
      });
      return;
    }

    // If we have a current workflow ID, update it directly without asking for name
    if (currentWorkflowId && currentWorkflowName) {
      setIsSaving(true);
      
      try {
        const workflowData = {
          name: currentWorkflowName,
          description: `Updated on ${new Date().toLocaleString()}`,
          nodes: nodes as WorkflowNode[],
          edges: edges as WorkflowEdge[],
        };

        console.log('Updating workflow:', currentWorkflowId, workflowData);
        const response = await apiService.updateWorkflow(currentWorkflowId, workflowData);
        console.log('Update response:', response);
        
        if (response.success) {
          setAlert({
            type: 'success',
            title: 'Workflow Updated',
            message: `Workflow "${currentWorkflowName}" has been updated successfully.`
          });
        } else {
          setAlert({
            type: 'error',
            title: 'Update Failed',
            message: response.error || response.message || 'Failed to update workflow'
          });
        }
      } catch (error) {
        console.error('Error updating workflow:', error);
        setAlert({
          type: 'error',
          title: 'Update Failed',
          message: 'Failed to connect to the server. Please try again.'
        });
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // If no current workflow, create a new one
    setInputDialog({
      title: 'Save New Workflow',
      message: 'Enter a name for your new workflow:',
      placeholder: 'My Workflow',
      defaultValue: '',
      onConfirm: async (workflowName: string) => {
        setInputDialog(null);
        setIsSaving(true);
        
        try {
          const workflowData = {
            name: workflowName,
            description: `Created on ${new Date().toLocaleString()}`,
            nodes: nodes as WorkflowNode[],
            edges: edges as WorkflowEdge[],
          };

          console.log('Creating new workflow:', workflowData);
          const response = await apiService.createWorkflow(workflowData);
          console.log('Create response:', response);
          
          if (response.success) {
            setCurrentWorkflowName(workflowName);
            setCurrentWorkflowId(response.data?.id);
            setAlert({
              type: 'success',
              title: 'Workflow Created',
              message: `Workflow "${workflowName}" has been created successfully.`
            });
          } else {
            setAlert({
              type: 'error',
              title: 'Save Failed',
              message: response.error || response.message || 'Failed to save workflow'
            });
            if (response.details) {
              console.log('Validation details:', response.details);
            }
          }
        } catch (error) {
          console.error('Error creating workflow:', error);
          setAlert({
            type: 'error',
            title: 'Save Failed',
            message: 'Failed to connect to the server. Please try again.'
          });
        } finally {
          setIsSaving(false);
        }
      }
    });
  }, [nodes, edges, validation, currentWorkflowId, currentWorkflowName]);

  const handleSaveAsWorkflow = useCallback(async () => {
    if (!validation.isValid) {
      setAlert({
        type: 'error',
        title: 'Cannot Save Workflow',
        message: `Please fix the following issues: ${validation.errors.map(e => e.message).join(', ')}`
      });
      return;
    }

    setInputDialog({
      title: 'Save As New Workflow',
      message: 'Enter a name for the new workflow copy:',
      placeholder: 'My Workflow Copy',
      defaultValue: currentWorkflowName ? `${currentWorkflowName} (Copy)` : '',
      onConfirm: async (workflowName: string) => {
        setInputDialog(null);
        setIsSaving(true);
        
        try {
          const workflowData = {
            name: workflowName,
            description: `Copy created on ${new Date().toLocaleString()}`,
            nodes: nodes as WorkflowNode[],
            edges: edges as WorkflowEdge[],
          };

          console.log('Creating workflow copy:', workflowData);
          const response = await apiService.createWorkflow(workflowData);
          console.log('Create copy response:', response);
          
          if (response.success) {
            setCurrentWorkflowName(workflowName);
            setCurrentWorkflowId(response.data?.id);
            setAlert({
              type: 'success',
              title: 'Workflow Copy Created',
              message: `Workflow "${workflowName}" has been created as a copy.`
            });
          } else {
            setAlert({
              type: 'error',
              title: 'Save Failed',
              message: response.error || response.message || 'Failed to save workflow copy'
            });
          }
        } catch (error) {
          console.error('Error creating workflow copy:', error);
          setAlert({
            type: 'error',
            title: 'Save Failed',
            message: 'Failed to connect to the server. Please try again.'
          });
        } finally {
          setIsSaving(false);
        }
      }
    });
  }, [nodes, edges, validation, currentWorkflowName]);

  const handleLoadWorkflow = useCallback(() => {
    setShowWorkflowList(true);
  }, []);

  const handleWorkflowSelected = useCallback((workflow: any) => {
    // Add onValueChange handlers to input nodes
    const nodesWithHandlers = workflow.nodes.map((node: WorkflowNode) => ({
      ...node,
      data: {
        ...node.data,
        onValueChange: node.type === 'input' ? (value: string) => {
          setNodes((nds) =>
            nds.map((n) =>
              n.id === node.id
                ? { ...n, data: { ...n.data, value } }
                : n
            )
          );
        } : undefined,
      },
    }));

    setNodes(nodesWithHandlers);
    setEdges(workflow.edges);
    setCurrentWorkflowName(workflow.name);
    setCurrentWorkflowId(workflow.id);
    setAlert({
      type: 'success',
      title: 'Workflow Loaded',
      message: `Workflow "${workflow.name}" has been loaded successfully.`
    });
  }, [setNodes, setEdges]);

  const handleClearCanvas = useCallback(() => {
    if (nodes.length > 0 || edges.length > 0) {
      setConfirmDialog({
        title: 'Clear Canvas',
        message: 'Are you sure you want to clear the canvas? This action cannot be undone.',
        confirmText: 'Clear',
        cancelText: 'Cancel',
        type: 'danger',
        onConfirm: () => {
          setNodes([]);
          setEdges([]);
          setSelectedNode(null);
          setCurrentWorkflowName(undefined);
          setCurrentWorkflowId(undefined);
          setConfirmDialog(null);
        }
      });
    }
  }, [nodes.length, edges.length, setNodes, setEdges]);

  const handleNewWorkflow = useCallback(() => {
    if (nodes.length > 0 || edges.length > 0) {
      setConfirmDialog({
        title: 'Create New Workflow',
        message: 'Create a new workflow? Any unsaved changes will be lost.',
        confirmText: 'Create New',
        cancelText: 'Cancel',
        type: 'warning',
        onConfirm: () => {
          setNodes([]);
          setEdges([]);
          setSelectedNode(null);
          setCurrentWorkflowName(undefined);
          setCurrentWorkflowId(undefined);
          setConfirmDialog(null);
        }
      });
    } else {
      // If canvas is already empty, just ensure it's clean
      setNodes([]);
      setEdges([]);
      setSelectedNode(null);
      setCurrentWorkflowName(undefined);
      setCurrentWorkflowId(undefined);
    }
  }, [nodes.length, edges.length, setNodes, setEdges]);

  return (
    <div className="workflow-container">
      <Toolbar
        onSave={handleSaveWorkflow}
        onSaveAs={handleSaveAsWorkflow}
        onLoad={handleLoadWorkflow}
        onClear={handleClearCanvas}
        onNew={handleNewWorkflow}
        validation={validation}
        isSaving={isSaving}
        currentWorkflowName={currentWorkflowName}
        isUpdating={!!currentWorkflowId}
      />
      
      <div className="workflow-content">
        <Sidebar />
        
        <div className="workflow-canvas" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            connectionLineType={ConnectionLineType.SmoothStep}
            defaultEdgeOptions={{
              type: 'smoothstep',
              markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 20,
                height: 20,
                color: '#3b82f6',
              },
              style: {
                stroke: '#3b82f6',
                strokeWidth: 2,
              },
            }}
            fitView
          >
            <Controls />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          </ReactFlow>
        </div>
      </div>

      <NodeSettingsPanel
        node={selectedNode}
        onUpdateNode={handleUpdateNode}
        onClose={() => setSelectedNode(null)}
      />

      {showWorkflowList && (
        <WorkflowList
          onLoadWorkflow={handleWorkflowSelected}
          onClose={() => setShowWorkflowList(false)}
        />
      )}

      {alert && (
        <Alert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {confirmDialog && (
        <ConfirmDialog
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText={confirmDialog.confirmText}
          cancelText={confirmDialog.cancelText}
          type={confirmDialog.type}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
        />
      )}

      {inputDialog && (
        <InputDialog
          title={inputDialog.title}
          message={inputDialog.message}
          placeholder={inputDialog.placeholder}
          defaultValue={inputDialog.defaultValue}
          onConfirm={inputDialog.onConfirm}
          onCancel={() => setInputDialog(null)}
        />
      )}

      {validation.errors.length > 0 && (
        <div className="validation-errors">
          <h4>Validation Issues</h4>
          <ul>
            {validation.errors.map((error, index) => (
              <li key={index}>
                <span className={`validation-error-dot ${error.type}`}></span>
                {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const WorkflowCanvasWithProvider: React.FC = () => (
  <ReactFlowProvider>
    <WorkflowCanvas />
  </ReactFlowProvider>
);

export default WorkflowCanvasWithProvider;