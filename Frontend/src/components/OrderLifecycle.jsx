import React from 'react';

const ORDER_STATUSES = [
  'Order Placed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered'
];

const OrderLifecycle = ({ status, placedAt, deliveredAt }) => {
  const currentIdx = ORDER_STATUSES.indexOf(status);
  return (
    <div style={{ margin: '2rem 0', padding: '2rem', background: 'linear-gradient(135deg, #333 0%, #222 100%)', borderRadius: '24px', color: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
      <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center', color: '#27ae60' }}>Order Life Cycle</h3>
      <div style={{ position: 'relative', marginBottom: '2.5rem', paddingBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap', position: 'relative' }}>
          {/* Connector line below circles */}
          <svg width="100%" height="32" style={{ position: 'absolute', left: 0, top: 32, zIndex: 1 }}>
            {ORDER_STATUSES.slice(0, -1).map((_, idx) => {
              const isCompleted = idx < currentIdx;
              const total = ORDER_STATUSES.length;
              const x1 = ((idx + 1) * (100 / total));
              const x2 = ((idx + 2) * (100 / total));
              return (
                <line
                  key={idx}
                  x1={`${x1}%`}
                  x2={`${x2}%`}
                  y1="16"
                  y2="16"
                  stroke={isCompleted ? '#27ae60' : '#888'}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
          {ORDER_STATUSES.map((step, idx) => {
            const isCompleted = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            return (
              <div key={step} style={{ flex: 1, textAlign: 'center', position: 'relative', minWidth: 80 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: isCompleted ? '#27ae60' : '#888',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  boxShadow: isCurrent ? '0 0 12px #27ae60' : 'none',
                  border: isCurrent ? '3px solid #fff' : 'none',
                  transition: 'all 0.3s',
                  zIndex: 2,
                }}>
                  {isCompleted ? <span>&#10003;</span> : idx + 1}
                </div>
                <span style={{ fontSize: '1rem', color: isCompleted ? '#27ae60' : '#bbb', fontWeight: isCurrent ? 'bold' : 'normal', marginTop: 8, display: 'block' }}>{step}</span>
                {idx === 0 && placedAt && (
                  <span style={{ marginTop: 6, fontSize: '0.9em', color: '#bbb', display: 'block' }}>
                    {new Date(placedAt).toLocaleString()}
                  </span>
                )}
                {idx === ORDER_STATUSES.length - 1 && deliveredAt && (
                  <span style={{ marginTop: 6, fontSize: '0.9em', color: '#bbb', display: 'block' }}>
                    {new Date(deliveredAt).toLocaleString()}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrderLifecycle;
