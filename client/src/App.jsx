import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Loader from './components/Loader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LiveChatWidget from './components/LiveChatWidget';
import ScrollToTop from './components/ScrollToTop';

import Home from './pages/Home';
import Cakes from './pages/Cakes';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Wishlist from './pages/Wishlist';
import About from './pages/About';
import Contact from './pages/Contact';
import Offers from './pages/Offers';
import UserDashboard from './pages/UserDashboard';
import CustomCakeRequest from './pages/CustomCakeRequest';

function App() {
  const [loading, setLoading] = useState(() => {
    return !sessionStorage.getItem('anytimecake_has_loaded');
  });

  const handleFinishLoader = () => {
    sessionStorage.setItem('anytimecake_has_loaded', 'true');
    setLoading(false);
  };

  return (
    <>
      <ScrollToTop />
      {loading && <Loader onFinish={handleFinishLoader} />}

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cakes" element={<Cakes />} />
            <Route path="/cakes/:slug" element={<ProductDetails />} />
            <Route path="/cake/:slug" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:orderId" element={<OrderSuccess />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/custom-cake-request" element={<CustomCakeRequest />} />
            <Route path="/dashboard" element={<UserDashboard />} />
          </Routes>
        </div>
        <Footer />
        <LiveChatWidget />
      </div>

      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        limit={3}
        theme="colored"
      />
    </>
  );
}

export default App;
