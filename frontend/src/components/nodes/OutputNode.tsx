import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { WorkflowNodeData } from '../../types/workflow';

interface OutputNodeProps extends NodeProps {
  data: WorkflowNodeData;
}

const OutputNode: React.FC<OutputNodeProps> = ({ data, selected }) => {
  return (
    <div className={`workflow-node output ${selected ? 'selected' : ''}`} style={{ position: 'relative' }}>
      <Handle
        type="target"
        position={Position.Top}
        id="input"
        style={{ 
          width: 12, 
          height: 12, 
          background: '#10b981',
          border: '2px solid #fff'
        }}
      />
      <div className="node-content">
        <div className="node-name output">
          {data.name || 'Output Node'}
        </div>
        {data.description && (
          <div className="node-description">{data.description}</div>
        )}
        <div className="node-output">
          {data.receivedValue || 'No input received'}
        </div>
      </div>
    </div>
  );
};

export default OutputNode;