import React from 'react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  onClose: () => void;
}

const Alert: React.FC<AlertProps> = ({ type, title, message, onClose }) => {
  const getAlertStyles = () => {
    switch (type) {
      case 'success':
        return {
          background: '#f0f9ff',
          border: '1px solid #0ea5e9',
          iconColor: '#0ea5e9',
          titleColor: '#0c4a6e',
          messageColor: '#075985'
        };
      case 'error':
        return {
          background: '#fef2f2',
          border: '1px solid #ef4444',
          iconColor: '#ef4444',
          titleColor: '#991b1b',
          messageColor: '#dc2626'
        };
      case 'warning':
        return {
          background: '#fffbeb',
          border: '1px solid #f59e0b',
          iconColor: '#f59e0b',
          titleColor: '#92400e',
          messageColor: '#d97706'
        };
      case 'info':
        return {
          background: '#f0f9ff',
          border: '1px solid #3b82f6',
          iconColor: '#3b82f6',
          titleColor: '#1e40af',
          messageColor: '#2563eb'
        };
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case 'warning':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'info':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const styles = getAlertStyles();

  return (
    <div className="modal-overlay">
      <div 
        className="modal-content" 
        style={{ 
          width: '400px',
          background: styles.background,
          border: styles.border
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ color: styles.iconColor, flexShrink: 0, marginTop: '2px' }}>
            {getIcon()}
          </div>
          
          <div style={{ flex: 1 }}>
            <h3 style={{ 
              margin: '0 0 8px 0',
              fontSize: '16px',
              fontWeight: '600',
              color: styles.titleColor
            }}>
              {title}
            </h3>
            
            <p style={{ 
              margin: '0 0 20px 0',
              fontSize: '14px',
              color: styles.messageColor,
              lineHeight: '1.5'
            }}>
              {message}
            </p>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={onClose}
                style={{
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: 'white',
                  background: styles.iconColor,
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Alert;