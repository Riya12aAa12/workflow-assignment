import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Workflow } from '../types/workflow';
import Alert from './Alert';
import ConfirmDialog from './ConfirmDialog';

interface WorkflowListProps {
  onLoadWorkflow: (workflow: Workflow) => void;
  onClose: () => void;
}

const WorkflowList: React.FC<WorkflowListProps> = ({ onLoadWorkflow, onClose }) => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [alert, setAlert] = useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getWorkflows();
      
      if (response.success && response.data) {
        setWorkflows(response.data);
      } else {
        setError(response.error || 'Failed to load workflows');
      }
    } catch (error) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadWorkflow = (workflow: Workflow) => {
    onLoadWorkflow(workflow);
    onClose();
  };

  const handleDeleteWorkflow = async (workflowId: string, workflowName: string) => {
    setConfirmDialog({
      title: 'Delete Workflow',
      message: `Are you sure you want to delete "${workflowName}"? This action cannot be undone.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const response = await apiService.deleteWorkflow(workflowId);
          if (response.success) {
            setWorkflows(workflows.filter(w => w.id !== workflowId));
            setAlert({
              type: 'success',
              title: 'Deleted',
              message: `Workflow "${workflowName}" has been deleted successfully.`
            });
          } else {
            setAlert({
              type: 'error',
              title: 'Delete Failed',
              message: response.error || 'Failed to delete workflow'
            });
          }
        } catch (error) {
          setAlert({
            type: 'error',
            title: 'Delete Failed',
            message: 'Failed to connect to server'
          });
        }
      }
    });
  };

  const formatDate = (dateString: Date | string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ width: '600px', maxHeight: '80vh' }}>
        <div className="modal-header">
          <h3 className="modal-title">Load Workflow</h3>
          <button onClick={onClose} className="modal-close">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div>Loading workflows...</div>
            </div>
          )}

          {error && (
            <div style={{ 
              color: '#dc2626', 
              textAlign: 'center', 
              padding: '40px',
              background: '#fef2f2',
              borderRadius: '6px',
              margin: '16px 0'
            }}>
              <div style={{ fontWeight: '500', marginBottom: '8px' }}>Error</div>
              <div>{error}</div>
              <button 
                onClick={loadWorkflows}
                style={{
                  marginTop: '12px',
                  padding: '6px 12px',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && workflows.length === 0 && (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px',
              color: '#6b7280'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <div style={{ fontWeight: '500', marginBottom: '8px' }}>No workflows found</div>
              <div>Create your first workflow to get started!</div>
            </div>
          )}

          {!loading && !error && workflows.length > 0 && (
            <div>
              <div style={{ 
                marginBottom: '16px', 
                fontSize: '14px', 
                color: '#6b7280' 
              }}>
                {workflows.length} workflow{workflows.length !== 1 ? 's' : ''} found
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {workflows.map((workflow) => (
                  <div
                    key={workflow.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '16px',
                      background: '#f9fafb',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f3f4f6';
                      e.currentTarget.style.borderColor = '#d1d5db';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f9fafb';
                      e.currentTarget.style.borderColor = '#e5e7eb';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontWeight: '600', 
                          fontSize: '16px', 
                          color: '#1f2937',
                          marginBottom: '4px'
                        }}>
                          {workflow.name}
                        </div>
                        
                        {workflow.description && (
                          <div style={{ 
                            fontSize: '14px', 
                            color: '#6b7280',
                            marginBottom: '8px'
                          }}>
                            {workflow.description}
                          </div>
                        )}
                        
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#9ca3af',
                          display: 'flex',
                          gap: '16px'
                        }}>
                          <span>{workflow.nodes.length} nodes</span>
                          <span>{workflow.edges.length} connections</span>
                          <span>Updated: {formatDate(workflow.updatedAt)}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                        <button
                          onClick={() => handleLoadWorkflow(workflow)}
                          style={{
                            padding: '6px 12px',
                            fontSize: '12px',
                            background: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                        >
                          Load
                        </button>
                        
                        <button
                          onClick={() => handleDeleteWorkflow(workflow.id, workflow.name)}
                          style={{
                            padding: '6px 12px',
                            fontSize: '12px',
                            background: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="modal-button secondary">
            Cancel
          </button>
        </div>
      </div>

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
          type="danger"
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
        />
      )}
    </div>
  );
};

export default WorkflowList;