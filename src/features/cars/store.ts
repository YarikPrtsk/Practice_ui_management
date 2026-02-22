import { create } from "zustand"
import { Car } from "../../types/models"
import { CarsApi } from "../../shared/api/cars.api"

interface CarsState {
  cars: Car[]
  loading: boolean
  fetchCars: () => Promise<void>
  createCar: (data: any) => Promise<void>
}

export const useCarsStore = create<CarsState>((set) => ({
  cars: [],
  loading: false,

  fetchCars: async () => {
    set({ loading: true })
    const cars = await CarsApi.getAll()
    set({ cars, loading: false })
  },

  createCar: async (data) => {
    await CarsApi.create(data)
    const cars = await CarsApi.getAll()
    set({ cars })
  }
}))
se })
  },

  createCar: async (data) => {
    await CarsApi.create(data)
    const cars = await CarsApi.getAll()
    set({ cars })
  }
}))
