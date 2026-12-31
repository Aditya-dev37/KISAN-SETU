import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('kisan_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    // Pre-fill with a couple of items so the cart screen looks alive out of the box
    return [
      {
        id: "prod-001",
        name: "Nashik Red Onion",
        category: "Vegetables",
        farmerId: "f-101",
        farmerName: "Rameshwar Patil",
        village: "Pimpalgaon Baswant, Nashik",
        farmerVerified: true,
        farmerPrice: 28,
        logisticsCharge: 3,
        unit: "kg",
        quantity: 5,
        image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "prod-002",
        name: "Junnar Hybrid Tomatoes",
        category: "Vegetables",
        farmerId: "f-106",
        farmerName: "Sunita Devi Jadhav",
        village: "Junnar, Pune",
        farmerVerified: true,
        farmerPrice: 32,
        logisticsCharge: 2,
        unit: "kg",
        quantity: 4,
        image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('kisan_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(prev =>
      prev.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems(prev => prev.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  // Group items by farmer
  const groupedByFarmer = items.reduce((acc, item) => {
    const key = item.farmerId || 'unknown';
    if (!acc[key]) {
      acc[key] = {
        farmerId: key,
        farmerName: item.farmerName || 'Independent Farmer',
        village: item.village || '',
        verified: item.farmerVerified ?? true,
        items: [],
        farmerSubtotal: 0,
        logisticsSubtotal: 0,
        groupTotal: 0
      };
    }
    const itemProduceTotal = item.farmerPrice * item.quantity;
    const itemLogisticsTotal = item.logisticsCharge * item.quantity;
    acc[key].items.push({
      ...item,
      produceTotal: itemProduceTotal,
      logisticsTotal: itemLogisticsTotal,
      lineTotal: itemProduceTotal + itemLogisticsTotal
    });
    acc[key].farmerSubtotal += itemProduceTotal;
    acc[key].logisticsSubtotal += itemLogisticsTotal;
    acc[key].groupTotal += (itemProduceTotal + itemLogisticsTotal);
    return acc;
  }, {});

  const farmerGroups = Object.values(groupedByFarmer);

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalProduceCost = farmerGroups.reduce((sum, g) => sum + g.farmerSubtotal, 0);
  const totalLogisticsCost = farmerGroups.reduce((sum, g) => sum + g.logisticsSubtotal, 0);
  const grandTotal = totalProduceCost + totalLogisticsCost;

  return (
    <CartContext.Provider
      value={{
        items,
        farmerGroups,
        totalItemsCount,
        totalProduceCost,
        totalLogisticsCost,
        grandTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
