import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OrderLifecycle from './OrderLifecycle';

const UserOrders = ({ userId }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) 
        {
            return;
        }
    fetch(`http://localhost:3000/api/orders/user/${userId}`)
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId]);

  console.log('Orders:', orders);
  console.log('userId prop:', userId);

  if (!userId) {
    return (
      <div style={{ color: '#fff', padding: '2rem' }}>
        <h2>User not found. Please log in again.</h2>
        <button onClick={() => navigate('/')}>Go to Home</button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif', padding: '2rem 0' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', background: 'linear-gradient(135deg, #333 0%, #222 100%)', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', padding: '2rem 2rem 1rem 2rem' }}>
        <button
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            margin: '24px',
            background: 'linear-gradient(90deg, #ff9800 0%, #f44336 100%)',
            color: '#222',
            border: '4px solid #fff',
            borderRadius: '12px',
            cursor: 'pointer',
            padding: '16px 32px',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            zIndex: 99999,
          }}
          onClick={() => navigate('/')}
        >
          &#8592; Back to Homepage
        </button>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center', color: '#ff9800' }}>Your Orders</h2>
        {loading ? (
          <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#bbb' }}>Loading...</p>
        ) : orders.length === 0 ? (
          <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#bbb' }}>No orders found.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {orders.map(order => (
              <li key={order._id} style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, #444 0%, #222 100%)', padding: '2rem', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#ff9800' }}>Order ID: {order.orderId}</span>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', color: order.status === 'Delivered' ? '#27ae60' : '#f44336' }}>Status: {order.status}</span>
                </div>
                <OrderLifecycle status={order.status === 'Placed' ? 'Order Placed' : order.status} placedAt={order.placedAt} deliveredAt={order.deliveredAt} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  <span><strong>Placed on:</strong> {new Date(order.placedAt).toLocaleString()}</span>
                  <span><strong>Delivers on:</strong> {
                    order.deliveredAt && !isNaN(Date.parse(order.deliveredAt))
                      ? new Date(order.deliveredAt).toLocaleString()
                      : (order.placedAt && (order.timeTaken || order.itemsDelivered?.timeTaken)
                          ? new Date(new Date(order.placedAt).getTime() + (order.timeTaken || order.itemsDelivered?.timeTaken) * 1000).toLocaleString()
                          : 'Pending')
                  }</span>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Items:</strong>
                  <ul style={{ margin: '0.5rem 0 0 1rem' }}>
                    {order.items.map(item => (
                      <li key={item.name} style={{ fontSize: '1rem', marginBottom: '0.3rem' }}>{item.name} <span style={{ color: '#bbb' }}>x {item.quantity}</span></li>
                    ))}
                  </ul>
                </div>
                <div style={{ textAlign: 'right', color: '#27ae60', fontWeight: 700, fontSize: '1.1rem' }}>
                  Total: ${order.items && order.items.length > 0
                    ? order.items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0).toFixed(2)
                    : '0.00'}
                </div>
                {order.nearestHotspot && (
                  <div style={{ marginTop: '1rem', color: '#2980b9', fontWeight: 600 }}>
                    Nearest Hotspot: {order.nearestHotspot.name || 'N/A'}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UserOrders;
