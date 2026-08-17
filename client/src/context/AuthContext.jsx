import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useUser, useClerk } from '@clerk/clerk-react';

axios.defaults.baseURL = 'http://localhost:5000';

export const AuthContext = createContext();


const ClerkSyncHandler = ({ onClerkUserSync }) => {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser();

  useEffect(() => {
    if (isLoaded && isSignedIn && clerkUser) {
      const email = clerkUser.primaryEmailAddress?.emailAddress;
      const syncKey = 'clerk_synced_' + clerkUser.id;
      const isAlreadySynced = sessionStorage.getItem(syncKey);

      if (email && !isAlreadySynced) {
        sessionStorage.setItem(syncKey, 'true');
        const nameToUse = clerkUser.fullName || clerkUser.firstName || clerkUser.username || (email ? email.split('@')[0] : 'Customer');
        onClerkUserSync({
          clerkId: clerkUser.id,
          name: nameToUse,
          email: email,
          phone: clerkUser.primaryPhoneNumber?.phoneNumber || '',
          avatar: clerkUser.imageUrl
        });
      }
    }
  }, [isLoaded, isSignedIn, clerkUser]);

  return null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('anytimecake_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('anytimecake_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const syncClerkUserToMongoDB = async (clerkData) => {
    try {
      const res = await axios.post('/api/auth/sync-user', clerkData);
      if (res.data.success) {
        setUser(res.data.user);
        setToken(res.data.token);
        localStorage.setItem('anytimecake_user', JSON.stringify(res.data.user));
        localStorage.setItem('anytimecake_token', res.data.token);
      }
    } catch (err) {
      console.error('[MongoDB Clerk Sync Error]', err);
    }
  };

  const loginUser = async (userData) => {
    try {
      setLoading(true);
      const res = await axios.post('/api/auth/sync-user', userData);
      if (res.data.success) {
        setUser(res.data.user);
        setToken(res.data.token);
        localStorage.setItem('anytimecake_user', JSON.stringify(res.data.user));
        localStorage.setItem('anytimecake_token', res.data.token);
        toast.success(`Welcome, ${res.data.user.name}!`);
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('anytimecake_user');
    localStorage.removeItem('anytimecake_token');
    localStorage.removeItem('anytimecake_cart');
    localStorage.removeItem('anytimecake_wishlist');
    toast.info('Logged out successfully');
  };

  const updateUserProfile = async (profileData) => {
    try {
      const res = await axios.put('/api/users/profile', profileData);
      if (res.data.success) {
        setUser(res.data.user);
        localStorage.setItem('anytimecake_user', JSON.stringify(res.data.user));
        toast.success('Profile updated!');
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      loginUser,
      logoutUser,
      updateUserProfile
    }}>
      <ClerkSyncHandler onClerkUserSync={syncClerkUserToMongoDB} />
      {children}
    </AuthContext.Provider>
  );
};
