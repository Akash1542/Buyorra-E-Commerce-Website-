import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Cart = ({ cartItems, setCartItems }) => {
  const navigate = useNavigate();

  const handleQuantityChange = (productId, newQuantity) => {
    setCartItems(cartItems.map(item =>
      item._id === productId
        ? { ...item, quantity: Math.max(1, newQuantity) }
        : item
    ));
  };

  const handleRemove = (productId) => {
    setCartItems(cartItems => {
      const item = cartItems.find(i => i._id === productId);
      if (item && item.quantity > 1) {
        return cartItems.map(i =>
          i._id === productId ? { ...i, quantity: i.quantity - 1 } : i
        );
      } else {
        return cartItems.filter(i => i._id !== productId);
      }
    });
  };

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const proceedToCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif', padding: '2rem 0' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto', background: 'linear-gradient(135deg, #333 0%, #222 100%)', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', padding: '2rem 2rem 1rem 2rem' }}>
        <button
          style={{
            marginBottom: '2rem',
            background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '24px',
            cursor: 'pointer',
            padding: '12px 32px',
            fontWeight: 'bold',
            fontSize: '1.1rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
          }}
          onClick={() => navigate('/')}
        >
          &larr; Back to Home
        </button>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center' }}>Your Cart</h2>
        {cartItems.length === 0 ? (
          <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#bbb' }}>Your cart is empty.</p>
        ) : (
          <div>
            {cartItems.map(item => (
              <div key={item._id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'linear-gradient(90deg, #444 0%, #222 100%)',
                borderRadius: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
                padding: '1rem 1.5rem',
                marginBottom: '1.5rem',
                border: '1px solid #27ae60',
                transition: 'transform 0.2s',
                cursor: 'pointer',
              }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{item.name}</h4>
                  <p style={{ color: '#eee', marginBottom: '0.5rem' }}>Price: <strong>${item.price}</strong></p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label style={{ fontWeight: 500 }}>Quantity:</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={e => handleQuantityChange(item._id, parseInt(e.target.value, 10))}
                      style={{ width: '60px', borderRadius: '8px', border: '1px solid #27ae60', padding: '4px', fontSize: '1rem', background: '#222', color: '#fff' }}
                    />
                  </div>
                </div>
                <button
                  style={{
                    background: 'linear-gradient(90deg, #f44336 0%, #ff9800 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    padding: '8px 20px',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    marginLeft: '1rem',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.10)'
                  }}
                  onClick={() => handleRemove(item._id)}
                >Remove</button>
              </div>
            ))}
            <div style={{ textAlign: 'right', marginTop: '2rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#27ae60' }}>Total: ${total.toFixed(2)}</h3>
            </div>
            <button
              style={{
                width: '100%',
                background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '16px',
                cursor: 'pointer',
                padding: '16px 0',
                fontWeight: 'bold',
                fontSize: '1.2rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
                marginBottom: '1rem',
              }}
              onClick={proceedToCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;