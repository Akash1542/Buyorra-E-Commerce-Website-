import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import upGradLogo from '/upgrad_logo.png'
import './App.css'
import SignUp from './components/SignUp'
import SignIn from './components/SignIn'
import HomePage from './components/HomePage'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import Orders from './components/Orders'
import UserOrders from './components/UserOrders'
import OrderConfirmation from './components/OrderConfirmation'

function App() {
  const [showSignUp, setShowSignUp] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('isLoggedIn') === 'true'
  )
  const [cart, setCart] = useState([])
  const [userId, setUserId] = useState(() => localStorage.getItem('userId') || '')

  // FIX: Accept user object and set userId correctly
  const handleLogin = (user) => {
    setIsLoggedIn(true)
    localStorage.setItem('isLoggedIn', 'true')
    if (user && user._id) {
      localStorage.setItem('userId', user._id)
      setUserId(user._id)
    }
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userId')
    setUserId('')
    setShowSignUp(false)
  }

  useEffect(() => {
    if (!isLoggedIn) {
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('userId')
      setUserId('')
    }
  }, [isLoggedIn])

  return (
    <Router>
      {isLoggedIn ? (
        <div>
          <button
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              padding: '8px 16px',
              background: '#e74c3c',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            onClick={handleLogout}
          >
            Logout
          </button>
          <Routes>
            <Route
              path="/"
              element={<HomePage cart={cart} setCart={setCart} userId={userId} />}
            />
            <Route
              path="/cart"
              element={<Cart cartItems={cart} setCartItems={setCart} />}
            />
            <Route
              path="/checkout"
              element={<Checkout cartItems={cart} setCartItems={setCart} />}
            />
            <Route
              path="/orders"
              element={<Orders userId={userId} />}
            />
            <Route path="/user-orders" element={<UserOrders userId={userId} />} />
            <Route path="/orderconfirmation" element={<OrderConfirmation cartItems={cart} clearCart={() => setCart([])} />} />
          </Routes>
        </div>
      ) : showSignUp ? (
        <div>
          <SignUp onLogin={handleLogin} />
          <p>
            Already have an account?{' '}
            <button onClick={() => setShowSignUp(false)}>
              Sign In
            </button>
          </p>
        </div>
      ) : (
        <div>
          <SignIn onLogin={handleLogin} />
          <p>
            Don't have an account?{' '}
            <button onClick={() => setShowSignUp(true)}>
              Sign Up
            </button>
          </p>
        </div>
      )}
    </Router>
  )
}

export default App