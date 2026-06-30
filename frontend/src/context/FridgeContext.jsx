import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';

const FridgeContext = createContext(null);

export const FridgeProvider = ({ children }) => {
  const [inventory, setInventory] = useState([]);
  const [scanResults, setScanResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/fridge/inventory');
      setInventory(res.data.items || []);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const scanFridge = useCallback(async (images) => {
    setScanning(true);
    try {
      const res = await api.post('/api/fridge/scan', { images });
      setScanResults(res.data.items);
      setInventory(res.data.inventory?.items || []);
      return res.data;
    } catch (error) {
      console.error('Fridge scan error:', error);
      throw error;
    } finally {
      setScanning(false);
    }
  }, []);

  const removeItem = useCallback(async (itemName) => {
    try {
      const res = await api.delete(`/api/fridge/inventory/${encodeURIComponent(itemName)}`);
      setInventory(res.data.inventory?.items || []);
      return res.data;
    } catch (error) {
      console.error('Remove item error:', error);
      throw error;
    }
  }, []);

  return (
    <FridgeContext.Provider value={{
      inventory, scanResults, loading, scanning,
      fetchInventory, scanFridge, removeItem, setScanResults,
    }}>
      {children}
    </FridgeContext.Provider>
  );
};

export const useFridge = () => {
  const ctx = useContext(FridgeContext);
  if (!ctx) throw new Error('useFridge must be used within FridgeProvider');
  return ctx;
};

export default FridgeContext;
