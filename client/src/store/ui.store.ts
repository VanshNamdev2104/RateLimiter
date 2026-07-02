import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  
  apiKeyModalOpen: boolean;
  setApiKeyModalOpen: (open: boolean) => void;
  
  selectedApiKeyId: string | null;
  setSelectedApiKeyId: (id: string | null) => void;

  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  apiKeyModalOpen: false,
  setApiKeyModalOpen: (open) => set({ apiKeyModalOpen: open }),
  
  selectedApiKeyId: null,
  setSelectedApiKeyId: (id) => set({ selectedApiKeyId: id }),

  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
}));
