import React, { useState, useEffect } from 'react';
import { WorkflowNode, WorkflowNodeData } from '../types/workflow';

interface NodeSettingsPanelProps {
  node: WorkflowNode | null;
  onUpdateNode: (nodeId: string, updates: Partial<WorkflowNodeData>) => void;
  onClose: () => void;
}

const NodeSettingsPanel: React.FC<NodeSettingsPanelProps> = ({
  node,
  onUpdateNode,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('');

  useEffect(() => {
    if (node) {
      setName(node.data.name || '');
      setDescription(node.data.description || '');
      setValue(node.data.value || '');
    }
  }, [node]);

  if (!node) return null;

  const handleSave = () => {
    if (name.trim()) {
      const updates: Partial<WorkflowNodeData> = {
        name: name.trim(),
        description: description.trim() || undefined,
      };

      if (node.type === 'input') {
        updates.value = value;
      }

      onUpdateNode(node.id, updates);
      onClose();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && name.trim()) {
      handleSave();
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">
            Edit {node.type === 'input' ? 'Input' : 'Output'} Node
          </h3>
          <button
            onClick={onClose}
            className="modal-close"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-form">
          <div className="form-group">
            <label className="form-label">
              Node Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter node name"
              className="form-input"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={2}
              className="form-textarea"
            />
          </div>

          {node.type === 'input' && (
            <div className="form-group">
              <label className="form-label">
                Default Value
              </label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Default text value"
                className="form-input"
              />
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button
            onClick={onClose}
            className="modal-button secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className={`modal-button ${name.trim() ? 'primary' : ''}`}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default NodeSettingsPanel;