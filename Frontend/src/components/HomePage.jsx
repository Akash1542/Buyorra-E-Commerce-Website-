import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = ({ cart, setCart, userId }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch products from backend API
    fetch('http://localhost:3000/api/items')
      .then(res => res.json())
      .then(data => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    // Fetch personalised recommendations
    if (userId) {
      fetch(`http://localhost:3000/api/recommendations/${userId}`)
        .then(res => res.json())
        .then(data => setRecommendations(data))
        .catch(() => setRecommendations([]));
    }
  }, [userId]);

  const addToCart = (item) => {
    setCart(prevCart => {
      const existing = prevCart.find(ci => ci._id === item._id);
      if (existing) {
        return prevCart.map(ci =>
          ci._id === item._id ? { ...ci, quantity: ci.quantity + 1, price: item.price } : ci
        );
      } else {
        return [...prevCart, { ...item, quantity: 1, price: item.price }];
      }
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif' }}>
      {/* Hero Section */}
      <div style={{ textAlign: 'center', padding: '3rem 1rem 2rem 1rem', background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)', borderRadius: '0 0 32px 32px', marginBottom: '2rem', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '1px' }}>Quick Commerce</h1>
        <p style={{ fontSize: '1.25rem', color: '#f5f5f5', marginBottom: '1.5rem' }}>Shop, order, and get your products delivered lightning fast!</p>
        <button
          style={{
            background: '#fff',
            color: '#27ae60',
            border: 'none',
            borderRadius: '24px',
            cursor: 'pointer',
            padding: '12px 32px',
            fontWeight: 'bold',
            fontSize: '1.1rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
            marginRight: '1rem',
          }}
          onClick={() => navigate('/cart')}
        >
          Go to Cart ({cart.length})
        </button>
        <button
          style={{
            background: '#fff',
            color: '#2980b9',
            border: 'none',
            borderRadius: '24px',
            cursor: 'pointer',
            padding: '12px 32px',
            fontWeight: 'bold',
            fontSize: '1.1rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.10)'
          }}
          onClick={() => navigate('/user-orders')}
        >
          Your Orders
        </button>
      </div>

      <div style={{ display: 'flex', maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        {/* Products Section */}
        <div style={{ flex: 3 }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: '1rem', color: '#27ae60' }}>Products</h2>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '2rem',
              justifyItems: 'center',
            }}>
              {items.map(item => (
                <div
                  key={item._id}
                  style={{
                    border: '1px solid #27ae60',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    width: '240px',
                    background: 'linear-gradient(135deg, #333 0%, #222 100%)',
                    color: '#fff',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.10)',
                    transition: 'transform 0.2s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{item.name}</h3>
                  <p style={{ color: '#eee', marginBottom: '0.5rem' }}>{item.description}</p>
                  <p style={{ fontWeight: 500 }}>
                    <strong>Price:</strong> ${item.price}
                  </p>
                  <button
                    style={{
                      background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      padding: '8px 20px',
                      fontWeight: 'bold',
                      fontSize: '1rem',
                      marginTop: '0.5rem',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.10)'
                    }}
                    onClick={() => addToCart(item)}
                  >Add to Cart</button>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Recommendations Section - right side */}
        {recommendations.length > 0 && (
          <div style={{ flex: 1, marginLeft: '2rem', marginTop: '2.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 600, marginBottom: '1rem', color: '#ff9800', textAlign: 'center' }}>Recommended</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {recommendations.map(item => (
                <div
                  key={item._id}
                  style={{
                    border: '2px solid #ff9800',
                    borderRadius: '12px',
                    padding: '1rem',
                    background: 'linear-gradient(135deg, #444 0%, #222 100%)',
                    color: '#fff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
                    transition: 'transform 0.2s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', textAlign: 'center' }}>{item.name}</h3>
                  <p style={{ fontWeight: 500, textAlign: 'center', marginBottom: 0 }}>
                    ${item.price}
                  </p>
                  <button
                    style={{
                      background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      padding: '6px 16px',
                      fontWeight: 'bold',
                      fontSize: '0.95rem',
                      marginTop: '0.5rem',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.10)'
                    }}
                    onClick={() => addToCart(item)}
                  >Add</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;