import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Dummy order status steps for demonstration
const ORDER_STATUSES = [
  'Order Placed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered'
];

const OrderConfirmation = () => {
  const location = useLocation();
  const { orderId, orderDetails } = location.state || {};
  console.log('OrderConfirmation location.state:', location.state);
  console.log('OrderConfirmation orderId:', orderId);
  console.log('OrderConfirmation orderDetails:', orderDetails);
  const [orderStatus, setOrderStatus] = useState(orderDetails?.status || 'Order Placed');
  const [loading, setLoading] = useState(false);

  // Optionally poll order status if you want live updates

  if (!orderId) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif', padding: '2rem 0' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto', background: 'linear-gradient(135deg, #333 0%, #222 100%)', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', padding: '2rem 2rem 1rem 2rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', color: '#27ae60' }}>No order to confirm.</h2>
          <button
            style={{
              marginTop: '2rem',
              background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '16px',
              cursor: 'pointer',
              padding: '16px 0',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
              width: '100%',
              marginBottom: '1rem',
            }}
            onClick={() => window.location.href = '/'}
          >
            &#8592; Back to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif', padding: '2rem 0' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto', background: 'linear-gradient(135deg, #333 0%, #222 100%)', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', padding: '2rem 2rem 1rem 2rem' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center', color: '#27ae60' }}>Order Confirmation</h2>
        <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem', textAlign: 'center' }}>Your order has been placed! <br />Order ID: <strong>{orderId}</strong></p>
        <div style={{ margin: '2rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', color: '#27ae60', textAlign: 'center' }}>Order Status</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {ORDER_STATUSES.map((status, idx) => (
                <div key={status} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: orderStatus === status || ORDER_STATUSES.indexOf(orderStatus) > idx ? '#27ae60' : '#bbb',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    boxShadow: orderStatus === status ? '0 0 8px #27ae60' : 'none',
                  }}>
                    {idx + 1}
                  </div>
                  <span style={{ fontSize: '0.95rem', color: orderStatus === status || ORDER_STATUSES.indexOf(orderStatus) > idx ? '#27ae60' : '#bbb', fontWeight: orderStatus === status ? 'bold' : 'normal' }}>{status}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ width: '100%', background: 'linear-gradient(135deg, #444 0%, #222 100%)', borderRadius: '16px', padding: '2rem', boxShadow: '0 2px 8px rgba(0,0,0,0.10)', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', color: '#27ae60' }}>Order Details</h3>
            <ul style={{ marginBottom: '1rem' }}>
              {orderDetails && orderDetails.itemsDelivered && orderDetails.itemsDelivered.map((item, idx) => (
                <li key={idx} style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
                  {item.name} <span style={{ color: '#bbb' }}>x {item.quantity}</span>
                </li>
              ))}
            </ul>
            <h4 style={{ textAlign: 'right', color: '#27ae60', fontWeight: 700 }}>Total: ${orderDetails && (orderDetails.itemsDelivered || orderDetails.items)
              ? (orderDetails.itemsDelivered || orderDetails.items).reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0).toFixed(2)
              : '0.00'}</h4>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
              Estimated Delivery Date: {
                orderDetails && orderDetails.deliveredAt && !isNaN(Date.parse(orderDetails.deliveredAt))
                  ? new Date(orderDetails.deliveredAt).toLocaleString()
                  : (orderDetails && orderDetails.placedAt && orderDetails.timeTaken
                      ? new Date(new Date(orderDetails.placedAt).getTime() + orderDetails.timeTaken * 1000).toLocaleString()
                      : 'Pending')
              }
            </h4>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
              Time Taken: {orderDetails && orderDetails.timeTaken ? `${orderDetails.timeTaken} seconds` : 'Pending'}
            </h4>
            {orderDetails && orderDetails.nearestHotspot && (
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                Nearest Hotspot: {orderDetails.nearestHotspot.name}
              </h4>
            )}
          </div>
        </div>
        <button
          style={{
            marginTop: '2rem',
            background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '16px',
            cursor: 'pointer',
            padding: '16px 0',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
            width: '100%',
            marginBottom: '1rem',
          }}
          onClick={() => window.location.href = '/'}
        >
          &#8592; Back to Homepage
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmation;