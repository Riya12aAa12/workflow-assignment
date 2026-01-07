import React from 'react';

const Sidebar: React.FC = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="sidebar" style={{ 
      width: '256px', 
      background: '#f9fafb', 
      borderRight: '1px solid #e5e7eb', 
      padding: '16px',
      minHeight: '100vh'
    }}>
      <h3 style={{ 
        fontSize: '18px', 
        fontWeight: '600', 
        marginBottom: '16px', 
        color: '#1f2937' 
      }}>
        Node Types
      </h3>
      
      <div className="node-types" style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '12px' 
      }}>
        <div
          className="node-type input"
          draggable
          onDragStart={(event) => onDragStart(event, 'input')}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '12px',
            background: '#dbeafe',
            border: '2px solid #93c5fd',
            borderRadius: '8px',
            cursor: 'move',
            transition: 'background-color 0.2s'
          }}
        >
          <div className="node-type-icon input" style={{
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            marginRight: '12px',
            background: '#3b82f6'
          }}></div>
          <div className="node-type-info">
            <div className="node-type-name input" style={{
              fontWeight: '500',
              marginBottom: '2px',
              color: '#1e40af'
            }}>Input Node</div>
            <div className="node-type-desc input" style={{
              fontSize: '12px',
              color: '#2563eb'
            }}>Provides data input</div>
          </div>
        </div>

        <div
          className="node-type output"
          draggable
          onDragStart={(event) => onDragStart(event, 'output')}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '12px',
            background: '#dcfce7',
            border: '2px solid #86efac',
            borderRadius: '8px',
            cursor: 'move',
            transition: 'background-color 0.2s'
          }}
        >
          <div className="node-type-icon output" style={{
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            marginRight: '12px',
            background: '#10b981'
          }}></div>
          <div className="node-type-info">
            <div className="node-type-name output" style={{
              fontWeight: '500',
              marginBottom: '2px',
              color: '#047857'
            }}>Output Node</div>
            <div className="node-type-desc output" style={{
              fontSize: '12px',
              color: '#059669'
            }}>Displays data output</div>
          </div>
        </div>
      </div>

      <div className="sidebar-instructions" style={{ marginTop: '32px' }}>
        <h4 style={{
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '8px',
          color: '#374151'
        }}>Instructions</h4>
        <ul style={{
          listStyle: 'none',
          padding: 0,
          margin: 0,
          fontSize: '12px',
          color: '#6b7280'
        }}>
          <li style={{ marginBottom: '4px' }}>• Drag nodes onto the canvas</li>
          <li style={{ marginBottom: '4px' }}>• Connect output ports to input ports</li>
          <li style={{ marginBottom: '4px' }}>• Click nodes to edit settings</li>
          <li style={{ marginBottom: '4px' }}>• Use toolbar to save/load workflows</li>
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;