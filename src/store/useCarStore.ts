import { create } from 'zustand';
import api from '../api/axios';
import type { Car, CarStatus } from '../types/car';

interface CarDTO extends Omit<Car, 'status'> { status: number; }

const statusMap: Record<number, CarStatus> = { 
  0: "Available", 1: "UnderModification", 2: "Sold", 3: "Reserved" 
};

interface CarState {
  cars: Car[];
  isLoading: boolean;
  fetchCars: (allSales?: any[], allModifications?: any[]) => Promise<void>;
  createCar: (payload: any) => Promise<void>; // Added
  updateCar: (id: string, car: any) => Promise<void>;
  updateStatus: (id: string, status: CarStatus) => Promise<void>;
}

export const useCarStore = create<CarState>((set) => ({
  cars: [],
  isLoading: false,

  fetchCars: async (allSales = [], allModifications = []) => {
    set({ isLoading: true });
    try {
      const response = await api.get<CarDTO[]>('/cars');
      const mappedCars = response.data.map(car => {
        const completionSale = allSales.find(
          s => s.carId === car.id && (s.status === 'Completed' || s.status === 2)
        );
        const activeMod = allModifications.find(m => m.carId === car.id && m.isActive);

        let finalStatus: CarStatus = statusMap[car.status] || "Available";
        if (completionSale) finalStatus = "Sold";
        else if (activeMod) finalStatus = "UnderModification";

        return {
          ...car,
          status: finalStatus,
          ownerName: completionSale ? completionSale.customerName : null,
          saleDate: completionSale ? completionSale.createdAt : null, 
          currentModification: activeMod ? activeMod.taskName : null
        };
      });
      set({ cars: mappedCars, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  createCar: async (payload) => {
    // This sends the POST request to your ASP.NET Core controller
    await api.post('/cars', payload);
  },

  updateCar: async (id, updatedData) => {
    await api.put(`/cars/${id}`, updatedData);
  },

  updateStatus: async (id, status) => {
    const reverseStatusMap: Record<string, number> = { 
      "Available": 0, "UnderModification": 1, "Sold": 2, "Reserved": 3 
    };
    await api.patch(`/cars/${id}/status`, { status: reverseStatusMap[status] });
  }
}));