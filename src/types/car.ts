
export type CarStatus = "Available" | "UnderModification" | "Sold" | "Reserved";

export const CarStatusValues = {
  Available: "Available" as CarStatus,
  UnderModification: "UnderModification" as CarStatus,
  Sold: "Sold" as CarStatus,
  Reserved: "Reserved" as CarStatus,
};

export interface Car {
  id: string;
  make: string;
  model: string;
  vinNumber: string;
  color: string;
  price: number;
  status: CarStatus;
  year: string;
  createdAt: string;
  updatedAt?: string;
  ownerName?: string | null;
}

export interface CreateCarRequest {
  make: string;
  model: string;
  vinNumber: string;
  color: string;
  price: number;
  year: string;
}