import api from './axios';
import type { List } from '../types';

export const listApi = {
  create: async (title: string, boardId: string): Promise<List> => {
    const res = await api.post('/lists', { title, boardId });
    return res.data.data.list;
  },

  update: async (id: string, payload: Partial<Pick<List, 'title' | 'isArchived'>>): Promise<List> => {
    const res = await api.patch(`/lists/${id}`, payload);
    return res.data.data.list;
  },

  reorder: async (boardId: string, listIds: string[]): Promise<void> => {
    await api.patch('/lists/reorder', { boardId, listIds });
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/lists/${id}`);
  },
};
