import { create } from 'zustand';
import api from '../api/axios';

export enum ModificationFrequency {
  DailyCleaning = 0,
  WeeklyInspection = 1,
  MonthlyDetailing = 2,
  QuarterlyService = 3,
  AnnuallyCertification = 4
}

export interface ModificationSchedule {
  id: string;
  carId: string;
  taskName: string;
  description: string;
  frequency: ModificationFrequency;
  nextDueDate: string;
  isActive: boolean;
  createdAt: string;
}

interface ModificationState {
  schedules: ModificationSchedule[];
  isLoading: boolean;
  fetchAllSchedules: () => Promise<void>;
  createSchedule: (data: any) => Promise<void>;
  updateSchedule: (id: string, data: any) => Promise<void>;
}

export const useModificationStore = create<ModificationState>((set, get) => ({
  schedules: [],
  isLoading: false,

  fetchAllSchedules: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/modification-schedules');
      const data = response.data?.value || response.data;
      set({ schedules: Array.isArray(data) ? data : [], isLoading: false });
    } catch (error) {
      set({ isLoading: false, schedules: [] });
    }
  },

  createSchedule: async (data) => {
    try {
      await api.post('/modification-schedules', data);
      await get().fetchAllSchedules(); 
    } catch (error) { throw error; }
  },

  updateSchedule: async (id, data) => {
    try {
      await api.put(`/modification-schedules/${id}`, data);
      await get().fetchAllSchedules();
    } catch (error) { console.error("Update failed", error); }
  }
}));