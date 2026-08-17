import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('anytimecake_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [coupon, setCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  useEffect(() => {
    localStorage.setItem('anytimecake_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (cake, options = {}) => {
    const {
      selectedWeight = cake.weightOptions?.[0]?.weight || '0.5 KG',
      selectedFlavor = cake.flavors?.[0] || 'Chocolate',
      customMessage = '',
      addons = { greetingCard: false, candles: false, knife: false, extraChocolate: false },
      quantity = 1
    } = options;

    const weightObj = cake.weightOptions?.find(w => w.weight === selectedWeight);
    const weightModifier = weightObj ? weightObj.priceModifier : 0;
    let addonCost = 0;
    if (addons.greetingCard) addonCost += 49;
    if (addons.candles) addonCost += 29;
    if (addons.knife) addonCost += 19;
    if (addons.extraChocolate) addonCost += 99;

    const basePrice = cake.price * (1 - (cake.discount || 0) / 100);
    const itemPrice = Math.round(basePrice + weightModifier + addonCost);

    const itemKey = `${cake._id}-${selectedWeight}-${selectedFlavor}-${customMessage}`;

    setCartItems(prevItems => {
      const existingIndex = prevItems.findIndex(item => item.itemKey === itemKey);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex].quantity += quantity;
        toast.success(`Updated quantity for ${cake.name} (${selectedWeight})`);
        return updated;
      } else {
        toast.success(`Added ${cake.name} to Cart! 🎂`);
        return [...prevItems, {
          itemKey,
          cakeId: cake._id,
          cake,
          name: cake.name,
          image: cake.images[0],
          selectedWeight,
          selectedFlavor,
          customMessage,
          addons,
          price: itemPrice,
          quantity
        }];
      }
    });
  };

  const updateQuantity = (itemKey, delta) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.itemKey === itemKey) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (itemKey) => {
    setCartItems(prev => prev.filter(item => item.itemKey !== itemKey));
    toast.info('Item removed from cart');
  };

  const clearCart = () => {
    setCartItems([]);
    setCoupon(null);
    setDiscountAmount(0);
    localStorage.removeItem('anytimecake_cart');
  };

  const applyCouponCode = async (code) => {
    try {
      const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const res = await axios.post('/api/coupons/apply', { code, orderAmount: subtotal });
      if (res.data.success) {
        setCoupon(res.data.code);
        setDiscountAmount(res.data.discount);
        toast.success(res.data.message);
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid Coupon Code');
      return false;
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setDiscountAmount(0);
    toast.info('Coupon removed');
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 999 || subtotal === 0 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05); 
  const grandTotal = Math.max(0, subtotal + deliveryFee + tax - discountAmount);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      coupon,
      discountAmount,
      applyCouponCode,
      removeCoupon,
      subtotal,
      deliveryFee,
      tax,
      grandTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};
