import React, { createContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('anytimecake_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('anytimecake_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (cake) => {
    const exists = wishlist.some(item => item._id === cake._id);
    if (exists) {
      setWishlist(prev => prev.filter(item => item._id !== cake._id));
      toast.info(`Removed ${cake.name} from Wishlist`);
    } else {
      setWishlist(prev => [...prev, cake]);
      toast.success(`Saved ${cake.name} to Wishlist ❤️`);
    }
  };

  const isInWishlist = (cakeId) => {
    return wishlist.some(item => item._id === cakeId);
  };

  const clearWishlist = () => {
    setWishlist([]);
    localStorage.removeItem('anytimecake_wishlist');
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist, clearWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};
