import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { WorkflowNodeData } from '../../types/workflow';

interface InputNodeProps extends NodeProps {
  data: WorkflowNodeData;
}

const InputNode: React.FC<InputNodeProps> = ({ data, selected }) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (data.onValueChange) {
      data.onValueChange(e.target.value);
    }
  };

  return (
    <div className={`workflow-node input ${selected ? 'selected' : ''}`} style={{ position: 'relative' }}>
      <div className="node-content">
        <div className="node-name input">
          {data.name || 'Input Node'}
        </div>
        {data.description && (
          <div className="node-description">{data.description}</div>
        )}
        <input
          type="text"
          value={data.value || ''}
          onChange={handleInputChange}
          placeholder="Enter text..."
          className="node-input"
        />
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        id="output"
        style={{ 
          width: 12, 
          height: 12, 
          background: '#3b82f6',
          border: '2px solid #fff'
        }}
      />
    </div>
  );
};

export default InputNode;