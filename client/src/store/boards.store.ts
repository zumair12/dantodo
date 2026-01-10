import { create } from 'zustand';
import type { Board } from '../types';
import { boardApi } from '../api/board.api';

interface BoardsStore {
  boards: Board[];
  isLoading: boolean;
  error: string | null;
  // Actions
  fetchBoards: () => Promise<void>;
  createBoard: (payload: { title: string; description?: string; background?: string }) => Promise<Board>;
  updateBoard: (id: string, payload: Partial<Board>) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  toggleStar: (id: string) => Promise<void>;
  setBoards: (boards: Board[]) => void;
}

export const useBoardsStore = create<BoardsStore>((set, get) => ({
  boards: [],
  isLoading: false,
  error: null,

  fetchBoards: async () => {
    set({ isLoading: true, error: null });
    try {
      const boards = await boardApi.getAll();
      set({ boards, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  createBoard: async (payload) => {
    const board = await boardApi.create(payload);
    set((state) => ({ boards: [board, ...state.boards] }));
    return board;
  },

  updateBoard: async (id, payload) => {
    const updated = await boardApi.update(id, payload);
    set((state) => ({
      boards: state.boards.map((b) => (b._id === id ? updated : b)),
    }));
  },

  deleteBoard: async (id) => {
    await boardApi.delete(id);
    set((state) => ({ boards: state.boards.filter((b) => b._id !== id) }));
  },

  toggleStar: async (id) => {
    const board = get().boards.find((b) => b._id === id);
    if (!board) return;
    await get().updateBoard(id, { isStarred: !board.isStarred });
  },

  setBoards: (boards) => set({ boards }),
}));
