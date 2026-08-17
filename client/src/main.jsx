import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import './styles/global.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const isClerkKeyValid = (key) => {
  return key && key.startsWith('pk_') && !key.includes('YOUR_CLERK_PUBLISHABLE_KEY_HERE');
};

const ClerkWrapper = ({ children }) => {
  if (isClerkKeyValid(PUBLISHABLE_KEY)) {
    return (
      <ClerkProvider
        publishableKey={PUBLISHABLE_KEY}
        signInFallbackRedirectUrl="/"
        signUpFallbackRedirectUrl="/"
        afterSignOutUrl="/"
      >
        {children}
      </ClerkProvider>
    );
  }
  return children;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClerkWrapper>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <SocketProvider>
                <App />
              </SocketProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ClerkWrapper>
  </React.StrictMode>
);
