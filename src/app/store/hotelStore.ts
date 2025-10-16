import { create } from "zustand";

interface HotelState {
  hotels: any[];
  selectedHotel: any | null;
  setHotels: (hotels: any[]) => void;
  setSelectedHotel: (hotel: any) => void;
  clearHotels: () => void;
}

export const useHotelStore = create<HotelState>((set) => ({
  hotels: [],
  selectedHotel: null,
  setHotels: (hotels) => set({ hotels }),
  setSelectedHotel: (hotel) => set({ selectedHotel: hotel }),
  clearHotels: () => set({ hotels: [], selectedHotel: null }),
}));
