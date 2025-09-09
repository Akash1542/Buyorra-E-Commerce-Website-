import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Checkout = ({ cartItems, setCartItems }) => {
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('');
  const [orderStats, setOrderStats] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Fetch address suggestions as user types
  const handleAddressChange = async (e) => {
    const {value} = e.target;
    setAddress(value);
    setSelectedLocation(null);
    if (value.length < 5) {
      setSuggestions([]);
      return;
    }
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}`;
    const res = await fetch(url);
    const data = await res.json();
    setSuggestions(data.slice(0, 5)); // Show top 5 suggestions
  };

  // When user selects a suggestion
  const handleSuggestionClick = (suggestion) => {
    setAddress(suggestion.display_name);
    setSelectedLocation(suggestion);
    setSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLocation) {
      alert('Please select a valid address from the suggestions.');
      return;
    }
    const userId = localStorage.getItem('userId');
    const orderItems = cartItems
      .filter(item => !!item.name)
      .map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price
      }));
    console.log('Order items:', orderItems);
    try {
      const res = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          items: orderItems,
          address: address,
          latitude: selectedLocation.lat,
          longitude: selectedLocation.lon
        }),
      });
      const data = await res.json();
      console.log(data); // Check if orderId is present
      setOrderStats(data);
      if (res.ok) {
        setCartItems([]);
        navigate('/orderconfirmation', { state: { orderId: data.orderId, orderDetails: data } }); // Pass orderId and details
      } else {
        setOrderStats({ message: data.message || 'Order failed' });
      }
    } catch {
      setOrderStats({ message: 'Server error' });
    }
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
          onClick={() => navigate('/cart')}
        >
          &larr; Back to Cart
        </button>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center' }}>Checkout</h2>
        {orderStats ? (
          <div style={{ marginTop: '2rem', color: '#fff', background: 'linear-gradient(135deg, #444 0%, #222 100%)', padding: '2rem', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem', color: '#27ae60' }}>Order Statistics</h3>
            <p><strong>Order ID:</strong> {orderStats.orderId}</p>
            <p><strong>Items Delivered:</strong></p>
            <ul>
              {orderStats.itemsDelivered && orderStats.itemsDelivered.map((item, idx) => (
                <li key={idx}>
                  {item.name}<br />
                  Quantity: {item.quantity}
                </li>
              ))}
            </ul>
            <p><strong>Placed on:</strong> {orderStats.placedAt}</p>
            <p><strong>Delivers on:</strong> {orderStats.deliveredAt || 'Pending'}</p>
            <p><strong>Time Taken:</strong> {orderStats.timeTaken ? `${orderStats.timeTaken} seconds` : 'Pending'}</p>
            {orderStats.nearestHotspot && (
              <p><strong>Nearest Hotspot:</strong> {orderStats.nearestHotspot.name}</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
            <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
              <label htmlFor="address" style={{ fontWeight: 600, fontSize: '1.1rem' }}>Address:</label>
              <input
                id="address"
                name="address"
                type="text"
                value={address}
                onChange={handleAddressChange}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  marginTop: '8px',
                  borderRadius: '8px',
                  border: '1px solid #27ae60',
                  fontSize: '1rem',
                  background: '#222',
                  color: '#fff'
                }}
              />
              {suggestions.length > 0 && (
                <ul
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: '100%',
                    width: '100%',
                    background: '#222',
                    color: '#fff',
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    borderRadius: '8px',
                    border: '1px solid #27ae60',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    zIndex: 10,
                    maxHeight: '180px',
                    overflowY: 'auto'
                  }}
                >
                  {suggestions.map((suggestion, idx) => (
                    <li
                      key={idx}
                      onClick={() => handleSuggestionClick(suggestion)}
                      style={{
                        padding: '12px',
                        cursor: 'pointer',
                        borderBottom: idx !== suggestions.length - 1 ? '1px solid #333' : 'none',
                        background: '#333',
                        color: '#fff'
                      }}
                    >
                      {suggestion.display_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="cardNumber" style={{ fontWeight: 600, fontSize: '1.1rem' }}>Card Number:</label>
              <input
                id="cardNumber"
                name="cardNumber"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={payment}
                onChange={e => {
                  // Only allow numbers
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setPayment(val);
                }}
                required
                maxLength={16}
                style={{ width: '100%', padding: '12px', marginTop: '8px', borderRadius: '8px', border: '1px solid #27ae60', fontSize: '1rem', background: '#222', color: '#fff' }}
              />
            </div>
            {/* Order Summary */}
            <div style={{ marginBottom: '2rem', background: 'linear-gradient(90deg, #444 0%, #222 100%)', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', color: '#27ae60' }}>Order Summary</h3>
              <ul style={{ marginBottom: '1rem' }}>
                {cartItems.map((item, idx) => (
                  <li key={idx} style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
                    {item.name} <span style={{ color: '#bbb' }}>x {item.quantity}</span> <span style={{ color: '#eee' }}>${item.price}</span>
                  </li>
                ))}
              </ul>
              <h4 style={{ textAlign: 'right', color: '#27ae60', fontWeight: 700 }}>Total: ${cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</h4>
            </div>
            <button
              type="submit"
              style={{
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
            >
              Place Order
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Checkout;