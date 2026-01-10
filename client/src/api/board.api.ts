import api from './axios';
import type { Board, List } from '../types';

export const boardApi = {
  getAll: async (): Promise<Board[]> => {
    const res = await api.get('/boards');
    return res.data.data.boards;
  },

  getById: async (id: string): Promise<{ board: Board; lists: List[] }> => {
    const res = await api.get(`/boards/${id}`);
    return res.data.data;
  },

  create: async (payload: {
    title: string;
    description?: string;
    background?: string;
  }): Promise<Board> => {
    const res = await api.post('/boards', payload);
    return res.data.data.board;
  },

  update: async (
    id: string,
    payload: Partial<Pick<Board, 'title' | 'description' | 'background' | 'isStarred'>>
  ): Promise<Board> => {
    const res = await api.patch(`/boards/${id}`, payload);
    return res.data.data.board;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/boards/${id}`);
  },
};
