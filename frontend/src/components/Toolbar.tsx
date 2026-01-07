import React from 'react';
import { WorkflowValidation } from '../types/workflow';

interface ToolbarProps {
  onSave: () => void;
  onSaveAs?: () => void;
  onLoad: () => void;
  onClear: () => void;
  onNew: () => void;
  validation: WorkflowValidation;
  isSaving?: boolean;
  currentWorkflowName?: string;
  isUpdating?: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  onSave, 
  onSaveAs,
  onLoad, 
  onClear, 
  onNew,
  validation, 
  isSaving = false,
  currentWorkflowName,
  isUpdating = false
}) => {
  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <div>
          <h1 className="toolbar-title">Workflow Builder</h1>
          {currentWorkflowName && (
            <div style={{ 
              fontSize: '12px', 
              color: '#6b7280', 
              marginTop: '2px' 
            }}>
              Current: {currentWorkflowName}
            </div>
          )}
        </div>
        
        {!validation.isValid && validation.errors.length > 0 && (
          <div className="toolbar-error">
            <svg fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{validation.errors.length} validation error(s)</span>
          </div>
        )}
      </div>

      <div className="toolbar-right">
        <button
          onClick={onNew}
          className="toolbar-button"
          style={{ background: '#10b981', color: 'white' }}
        >
          New Workflow
        </button>
        
        <button
          onClick={onLoad}
          className="toolbar-button"
        >
          Load Workflow
        </button>
        
        <button
          onClick={onClear}
          className="toolbar-button danger"
        >
          Clear Canvas
        </button>
        
        <button
          onClick={onSave}
          disabled={!validation.isValid || isSaving}
          className={`toolbar-button ${validation.isValid && !isSaving ? 'primary' : ''}`}
        >
          {isSaving 
            ? (isUpdating ? 'Updating...' : 'Saving...') 
            : (isUpdating ? 'Update Workflow' : 'Save Workflow')
          }
        </button>

        {isUpdating && onSaveAs && (
          <button
            onClick={onSaveAs}
            disabled={!validation.isValid || isSaving}
            className="toolbar-button"
            style={{ background: '#059669', color: 'white' }}
          >
            Save As Copy
          </button>
        )}
      </div>
    </div>
  );
};

export default Toolbar;