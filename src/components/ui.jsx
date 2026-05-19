import React from 'react';
export const Badge = ({ children, variant = 'neutral', className = '' }) => {
  const badgeClass = `badge badge-${variant} ${className}`.trim();
  
  return (
    <span className={badgeClass}>
      {children}
    </span>
  );
};
 export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) => {
  const btnClass = `btn btn-${variant} btn-${size} ${className}`.trim();
  
  return (
    <button className={btnClass} {...props}>
      {children}
    </button>
  );
};
 export const Card = ({ children, className = '', ...props }) => (
  <div className={`card ${className}`.trim()} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ title, action, className = '', ...props }) => (
  <div className={`card-header ${className}`.trim()} {...props}>
    {title && <h3 className="card-title">{title}</h3>}
    {action && <div className="card-action">{action}</div>}
  </div>
);

export const CardBody = ({ children, className = '', ...props }) => (
  <div className={`card-body ${className}`.trim()} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ children, className = '', ...props }) => (
  <div className={`card-footer ${className}`.trim()} {...props}>
    {children}
  </div>
);

export const StatCard = ({ label, value, icon, color = 'primary' }) => (
  <Card>
    <div className="stat-card">
      <div 
        className="stat-icon" 
        style={{ 
          backgroundColor: `var(--${color}-light)`, 
          color: `var(--${color}-color)` 
        }}
      >
        {icon}
      </div>
      <div className="stat-content">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  </Card>
);
 import { FaCheck } from 'react-icons/fa';
export const StatusProgress = ({ steps, currentStep }) => {
  const currentIndex = steps.findIndex(step => step.id === currentStep);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;
  
  const progressWidth = `${(activeIndex / (steps.length - 1)) * 100}%`;

  return (
    <div className="status-progress">
      <div className="status-line"></div>
      <div className="status-line-active" style={{ width: progressWidth }}></div>
      
      {steps.map((step, idx) => {
        let status = '';
        if (idx < activeIndex) status = 'completed';
        else if (idx === activeIndex) status = 'active';
        
        return (
          <div key={step.id} className={`status-step ${status}`}>
            <div className="status-circle">
              {status === 'completed' && <FaCheck size={10} />}
            </div>
            <div className="status-label">{step.label}</div>
          </div>
        );
      })}
    </div>
  );
};
 export const Table = ({ columns, data, keyField = 'id', emptyMessage = 'No data available' }) => {
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={{ width: col.width }}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data && data.length > 0 ? (
            data.map((row, idx) => (
              <tr key={row[keyField] || idx}>
                {columns.map((col, colIdx) => (
                  <td key={colIdx}>
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="table-empty">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

