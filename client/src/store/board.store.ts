import { create } from 'zustand';
import type { Board, List, Card } from '../types';
import { boardApi } from '../api/board.api';
import { listApi } from '../api/list.api';
import { cardApi } from '../api/card.api';

interface BoardStore {
  board: Board | null;
  lists: List[];
  isLoading: boolean;
  error: string | null;
  activeCardId: string | null;

  // Board actions
  fetchBoard: (id: string) => Promise<void>;
  updateBoard: (id: string, payload: Partial<Board>) => Promise<void>;
  clearBoard: () => void;

  // List actions
  addList: (title: string) => Promise<void>;
  updateList: (id: string, payload: Partial<List>) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
  reorderLists: (newLists: List[]) => void;
  syncListReorder: (listIds: string[]) => Promise<void>;

  // Card actions
  addCard: (title: string, listId: string) => Promise<void>;
  updateCard: (id: string, payload: Partial<Card>) => Promise<void>;
  deleteCard: (cardId: string, listId: string) => Promise<void>;
  moveCard: (
    cardId: string,
    sourceListId: string,
    destinationListId: string,
    sourceLists: List[]
  ) => Promise<void>;
  setActiveCard: (id: string | null) => void;

  // Optimistic updates
  setLists: (lists: List[]) => void;
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  board: null,
  lists: [],
  isLoading: false,
  error: null,
  activeCardId: null,

  fetchBoard: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const { board, lists } = await boardApi.getById(id);
      set({ board, lists, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, isLoading: false });
    }
  },

  updateBoard: async (id, payload) => {
    const updated = await boardApi.update(id, payload);
    set({ board: updated });
  },

  clearBoard: () => set({ board: null, lists: [], activeCardId: null }),

  // ─── List Actions ─────────────────────────────────────────────────────────

  addList: async (title) => {
    const { board } = get();
    if (!board) return;
    const list = await listApi.create(title, board._id);
    set((state) => ({ lists: [...state.lists, { ...list, cards: [] }] }));
  },

  updateList: async (id, payload) => {
    await listApi.update(id, payload);
    set((state) => ({
      lists: state.lists.map((l) => (l._id === id ? { ...l, ...payload } : l)),
    }));
  },

  deleteList: async (id) => {
    await listApi.delete(id);
    set((state) => ({ lists: state.lists.filter((l) => l._id !== id) }));
  },

  reorderLists: (newLists) => set({ lists: newLists }),

  syncListReorder: async (listIds) => {
    const { board } = get();
    if (!board) return;
    await listApi.reorder(board._id, listIds);
  },

  // ─── Card Actions ─────────────────────────────────────────────────────────

  addCard: async (title, listId) => {
    const { board } = get();
    if (!board) return;
    const card = await cardApi.create(title, listId, board._id);
    set((state) => ({
      lists: state.lists.map((l) =>
        l._id === listId ? { ...l, cards: [...l.cards, card] } : l
      ),
    }));
  },

  updateCard: async (id, payload) => {
    const updated = await cardApi.update(id, payload);
    set((state) => ({
      lists: state.lists.map((l) => ({
        ...l,
        cards: l.cards.map((c) => (c._id === id ? { ...c, ...updated } : c)),
      })),
    }));
  },

  deleteCard: async (cardId, listId) => {
    await cardApi.delete(cardId);
    set((state) => ({
      lists: state.lists.map((l) =>
        l._id === listId ? { ...l, cards: l.cards.filter((c) => c._id !== cardId) } : l
      ),
    }));
  },

  moveCard: async (cardId, sourceListId, destinationListId, optimisticLists) => {
    // State is already updated optimistically — just sync to server
    const sourceList = optimisticLists.find((l) => l._id === sourceListId);
    const destList = optimisticLists.find((l) => l._id === destinationListId);

    await cardApi.move({
      cardId,
      sourceListId,
      destinationListId,
      sourceCardIds: sourceList?.cards.map((c) => c._id),
      destinationCardIds: destList?.cards.map((c) => c._id),
    });
  },

  setActiveCard: (id) => set({ activeCardId: id }),
  setLists: (lists) => set({ lists }),
}));
