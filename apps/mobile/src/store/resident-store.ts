import { create } from 'zustand';

interface ResidentState {
  userId: string | null;
  activeSocietyId: string | null;
  activeFlatId: string | null;
  role: 'owner' | 'tenant' | 'family_member' | null;
  availableFlats: Array<{ flatId: string; societyId: string; societyName: string; flatNumber: string; blockName: string; role: string }>;
  
  // Actions
  setSession: (data: { userId: string; activeSocietyId: string; activeFlatId: string; role: any; availableFlats: any[] }) => void;
  setActiveFlat: (flatId: string, societyId: string) => void;
  clearSession: () => void;
}

export const useResidentStore = create<ResidentState>((set) => ({
  userId: null,
  activeSocietyId: null,
  activeFlatId: null,
  role: null,
  availableFlats: [],
  
  setSession: (data) => set({ ...data }),
  setActiveFlat: (flatId, societyId) => set({ activeFlatId: flatId, activeSocietyId: societyId }),
  clearSession: () => set({ userId: null, activeSocietyId: null, activeFlatId: null, role: null, availableFlats: [] }),
}));
