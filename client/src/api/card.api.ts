import api from './axios';
import type { Card, ChecklistItem, Comment } from '../types';

export const cardApi = {
  create: async (title: string, listId: string, boardId: string): Promise<Card> => {
    const res = await api.post('/cards', { title, listId, boardId });
    return res.data.data.card;
  },

  getById: async (id: string): Promise<Card> => {
    const res = await api.get(`/cards/${id}`);
    return res.data.data.card;
  },

  update: async (id: string, payload: Partial<Card>): Promise<Card> => {
    const res = await api.patch(`/cards/${id}`, payload);
    return res.data.data.card;
  },

  move: async (payload: {
    cardId: string;
    sourceListId: string;
    destinationListId: string;
    sourceCardIds?: string[];
    destinationCardIds?: string[];
  }): Promise<void> => {
    await api.patch('/cards/move', payload);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/cards/${id}`);
  },

  addComment: async (id: string, text: string): Promise<Comment[]> => {
    const res = await api.post(`/cards/${id}/comments`, { text });
    return res.data.data.comments;
  },

  addChecklistItem: async (id: string, text: string): Promise<ChecklistItem[]> => {
    const res = await api.post(`/cards/${id}/checklist`, { text });
    return res.data.data.checklist;
  },

  updateChecklistItem: async (
    cardId: string,
    itemId: string,
    payload: Partial<ChecklistItem>
  ): Promise<ChecklistItem[]> => {
    const res = await api.patch(`/cards/${cardId}/checklist/${itemId}`, payload);
    return res.data.data.checklist;
  },
};
