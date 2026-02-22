// src/store/useCarSaleStore.ts
import { create } from 'zustand';
import api from '../api/axios';
import type { CarSale } from '../types/carSale';

const priorityMap: Record<number, string> = { 0: 'Low', 1: 'Medium', 2: 'High', 3: 'Urgent' };
const statusMap: Record<number, string> = { 0: 'Scheduled', 1: 'InProgress', 2: 'Completed', 3: 'Cancelled' };
const priorityToNumber: Record<string, number> = { 'Low': 0, 'Medium': 1, 'High': 2, 'Urgent': 3 };

interface CarSaleState {
  sales: CarSale[];
  isLoading: boolean;
  fetchSales: () => Promise<void>;
  createSale: (request: any) => Promise<void>;
  updateSale: (id: string, request: any) => Promise<void>; // Added
  startSale: (id: string) => Promise<void>;
  completeSale: (id: string, notes: string) => Promise<void>;
  cancelSale: (id: string) => Promise<void>;
}

export const useCarSaleStore = create<CarSaleState>((set, get) => ({
  sales: [],
  isLoading: false,

  fetchSales: async () => {
  set({ isLoading: true });
  try {
    const response = await api.get('/car-sales');
    
    const mappedData = response.data.map((sale: any) => ({
      ...sale,
      // 1. Map Priority and Status integers to Strings for the UI
      priority: priorityMap[sale.priority] || 'Medium',
      status: statusMap[sale.status] || 'Scheduled',
      
      // 2. USE THE FLATTENED NAME FROM SWAGGER
      // Swagger shows "customerName", so we use that directly.
      customerName: sale.customerName || "Unknown Customer"
    }));

    set({ sales: mappedData, isLoading: false });
  } catch (error) {
    set({ isLoading: false });
    console.error("Fetch sales failed:", error);
  }
},

  createSale: async (request) => {
    const payload = { ...request, priority: priorityToNumber[request.priority] ?? 1 };
    await api.post('/car-sales', payload);
    await get().fetchSales();
  },

  updateSale: async (id, request) => {
  // CRITICAL: Construct the payload to match the backend DTO exactly.
  // Do NOT spread the whole 'request' object because it contains 
  // frontend-only fields like 'customerName' or 'status' (strings).
  const payload = {
    title: request.title,
    description: request.description,
    priority: priorityToNumber[request.priority] ?? 1, // Sends 0, 1, 2, or 3
    scheduledDate: request.scheduledDate || new Date().toISOString()
  };

  try {
    await api.put(`/car-sales/${id}`, payload);
    await get().fetchSales();
  } catch (error) {
    console.error("Update failed. Payload sent:", payload);
    throw error;
  }
},

  startSale: async (id) => {
    await api.patch(`/car-sales/${id}/start`);
    await get().fetchSales();
  },

  completeSale: async (id, completionNotes) => {
    await api.post(`/car-sales/${id}/complete`, { completionNotes });
    await get().fetchSales();
  },

  cancelSale: async (id) => {
    await api.post(`/car-sales/${id}/cancel`);
    await get().fetchSales();
  }
}));