// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  color: string;
  createdAt: string;
}

// ─── Label ────────────────────────────────────────────────────────────────────
export interface Label {
  _id: string;
  name: string;
  color: string;
  board: string;
}

// ─── ChecklistItem ────────────────────────────────────────────────────────────
export interface ChecklistItem {
  _id: string;
  text: string;
  isCompleted: boolean;
}

// ─── Comment ──────────────────────────────────────────────────────────────────
export interface Comment {
  _id: string;
  text: string;
  author: User;
  createdAt: string;
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Card {
  _id: string;
  title: string;
  description: string;
  list: string;
  board: string;
  position: number;
  labels: Label[];
  assignees: User[];
  dueDate: string | null;
  priority: Priority;
  checklist: ChecklistItem[];
  comments: Comment[];
  coverColor: string | null;
  isArchived: boolean;
  checklistProgress?: { completed: number; total: number } | null;
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── List ─────────────────────────────────────────────────────────────────────
export interface List {
  _id: string;
  title: string;
  board: string;
  position: number;
  cards: Card[];
  isArchived: boolean;
}

// ─── Board Member ─────────────────────────────────────────────────────────────
export interface BoardMember {
  user: User;
  role: 'admin' | 'member' | 'viewer';
}

// ─── Board ────────────────────────────────────────────────────────────────────
export interface Board {
  _id: string;
  title: string;
  description: string;
  background: string;
  owner: User;
  members: BoardMember[];
  lists: string[];
  labels: Label[];
  isArchived: boolean;
  isStarred: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── API Response ─────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── DnD ──────────────────────────────────────────────────────────────────────
export interface DragResult {
  draggableId: string;
  type: string;
  source: { droppableId: string; index: number };
  destination: { droppableId: string; index: number } | null;
}
