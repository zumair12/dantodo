import api from './axios';
import type { User } from '../types';

interface AuthPayload {
  user: User;
  token: string;
}

export const authApi = {
  register: async (name: string, email: string, password: string): Promise<AuthPayload> => {
    const res = await api.post('/auth/register', { name, email, password });
    return res.data.data;
  },

  login: async (email: string, password: string): Promise<AuthPayload> => {
    const res = await api.post('/auth/login', { email, password });
    return res.data.data;
  },

  getMe: async (): Promise<User> => {
    const res = await api.get('/auth/me');
    return res.data.data.user;
  },

  updateProfile: async (updates: Partial<Pick<User, 'name' | 'color'>>): Promise<User> => {
    const res = await api.patch('/auth/me', updates);
    return res.data.data.user;
  },
};
