import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  AlignLeft,
  Calendar,
  CheckSquare,
  MessageSquare,
  Flag,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { format, isPast } from 'date-fns';
import toast from 'react-hot-toast';
import type { Card, Priority } from '../../types';
import { cardApi } from '../../api/card.api';
import { useBoardStore } from '../../store/board.store';
import { useAuthStore } from '../../store/auth.store';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';

interface CardModalProps {
  cardId: string;
  listTitle: string;
  onClose: () => void;
}

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#f97316' },
  { value: 'urgent', label: 'Urgent', color: '#ef4444' },
];

const COVER_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#64748b',
];

export const CardModal = ({ cardId, listTitle, onClose }: CardModalProps) => {
  const [card, setCard] = useState<Card | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');
  const [isAddingCheck, setIsAddingCheck] = useState(false);
  const [isSavingDesc, setIsSavingDesc] = useState(false);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuthStore();
  const { updateCard, deleteCard } = useBoardStore();

  const fetchCard = useCallback(async () => {
    try {
      const fetched = await cardApi.getById(cardId);
      setCard(fetched);
    } catch {
      toast.error('Failed to load card');
      onClose();
    } finally {
      setIsLoading(false);
    }
  }, [cardId, onClose]);

  useEffect(() => {
    fetchCard();
  }, [fetchCard]);

  const handleTitleBlur = async (e: React.FocusEvent<HTMLTextAreaElement>) => {
    const newTitle = e.target.value.trim();
    if (!newTitle || newTitle === card?.title) return;
    await updateCard(cardId, { title: newTitle });
    setCard((prev) => prev ? { ...prev, title: newTitle } : prev);
  };

  const handleDescBlur = async () => {
    if (!card || !descRef.current) return;
    const newDesc = descRef.current.value;
    if (newDesc === card.description) return;
    setIsSavingDesc(true);
    await updateCard(cardId, { description: newDesc });
    setCard((prev) => prev ? { ...prev, description: newDesc } : prev);
    setIsSavingDesc(false);
  };

  const handlePriorityChange = async (priority: Priority) => {
    if (!card) return;
    await updateCard(cardId, { priority });
    setCard((prev) => prev ? { ...prev, priority } : prev);
    toast.success('Priority updated');
  };

  const handleDueDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const dueDate = e.target.value || null;
    await updateCard(cardId, { dueDate });
    setCard((prev) => prev ? { ...prev, dueDate } : prev);
  };

  const handleCoverColor = async (color: string | null) => {
    await updateCard(cardId, { coverColor: color });
    setCard((prev) => prev ? { ...prev, coverColor: color } : prev);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const comments = await cardApi.addComment(cardId, newComment.trim());
      setCard((prev) => prev ? { ...prev, comments } : prev);
      setNewComment('');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  const handleAddCheckItem = async () => {
    if (!newCheckItem.trim()) return;
    try {
      const checklist = await cardApi.addChecklistItem(cardId, newCheckItem.trim());
      setCard((prev) => prev ? { ...prev, checklist } : prev);
      setNewCheckItem('');
      setIsAddingCheck(false);
    } catch {
      toast.error('Failed to add item');
    }
  };

  const handleToggleCheckItem = async (itemId: string, isCompleted: boolean) => {
    try {
      const checklist = await cardApi.updateChecklistItem(cardId, itemId, { isCompleted });
      setCard((prev) => prev ? { ...prev, checklist } : prev);
    } catch {
      toast.error('Failed to update item');
    }
  };

  const handleDelete = async () => {
    if (!card) return;
    if (!window.confirm('Delete this card?')) return;
    await deleteCard(cardId, card.list);
    toast.success('Card deleted');
    onClose();
  };

  if (isLoading) {
    return (
      <Modal isOpen onClose={onClose} size="lg">
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto', borderTopColor: 'var(--color-brand)' }} />
        </div>
      </Modal>
    );
  }

  if (!card) return null;

  const checkProgress = card.checklist.length > 0
    ? Math.round((card.checklist.filter((i) => i.isCompleted).length / card.checklist.length) * 100)
    : 0;

  const isOverdue = card.dueDate && isPast(new Date(card.dueDate));

  return (
    <Modal isOpen onClose={onClose} size="lg">
      {/* Cover */}
      {card.coverColor && (
        <div
          style={{
            height: 120,
            background: card.coverColor,
            borderRadius: '20px 20px 0 0',
            display: 'flex',
            alignItems: 'flex-end',
            padding: '0.75rem',
            justifyContent: 'flex-end',
          }}
        >
          <button
            className="btn btn-ghost btn-sm"
            style={{ background: 'rgba(0,0,0,0.3)', color: 'white' }}
            onClick={onClose}
          >
            <X size={14} /> Close
          </button>
        </div>
      )}

      {/* Header */}
      <div className="modal-header" style={card.coverColor ? { paddingTop: '1rem' } : {}}>
        <AlignLeft size={18} className="modal-icon" />
        <textarea
          className="modal-title-input"
          defaultValue={card.title}
          onBlur={handleTitleBlur}
          rows={1}
          style={{ minHeight: 'unset' }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = el.scrollHeight + 'px';
          }}
        />
        {!card.coverColor && (
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* In list badge */}
      <div style={{ padding: '0 1.5rem 0.5rem 3.5rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          in <strong style={{ color: 'var(--color-text-secondary)' }}>{listTitle}</strong>
        </span>
      </div>

      {/* Body */}
      <div className="modal-body">
        {/* Main */}
        <div className="modal-main">
          {/* Description */}
          <div className="modal-section">
            <div className="modal-section-title">
              <AlignLeft size={14} /> Description
              {isSavingDesc && <span style={{ fontSize: '0.7rem', color: 'var(--color-brand)' }}>Saving…</span>}
            </div>
            <textarea
              ref={descRef}
              className="modal-description"
              defaultValue={card.description}
              placeholder="Add a more detailed description…"
              onBlur={handleDescBlur}
              rows={4}
            />
          </div>

          {/* Checklist */}
          {(card.checklist.length > 0 || isAddingCheck) && (
            <div className="modal-section">
              <div className="modal-section-title">
                <CheckSquare size={14} /> Checklist
                <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                  {checkProgress}%
                </span>
              </div>
              {card.checklist.length > 0 && (
                <div className="checklist-progress" style={{ marginBottom: '0.75rem' }}>
                  <div
                    className="checklist-progress-bar"
                    style={{ width: `${checkProgress}%` }}
                  />
                </div>
              )}
              {card.checklist.map((item) => (
                <div key={item._id} className="checklist-item">
                  <input
                    type="checkbox"
                    checked={item.isCompleted}
                    onChange={(e) => handleToggleCheckItem(item._id, e.target.checked)}
                  />
                  <span className={`checklist-item-text ${item.isCompleted ? 'completed' : ''}`}>
                    {item.text}
                  </span>
                </div>
              ))}

              {isAddingCheck ? (
                <div className="add-item-form" style={{ marginTop: '0.5rem' }}>
                  <input
                    className="form-input"
                    placeholder="Add an item"
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCheckItem()}
                    autoFocus
                  />
                  <div className="add-item-actions">
                    <button className="btn btn-primary btn-sm" onClick={handleAddCheckItem}>Add</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setIsAddingCheck(false)}>
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '0.5rem' }}
                  onClick={() => setIsAddingCheck(true)}
                >
                  + Add item
                </button>
              )}
            </div>
          )}

          {/* Comments */}
          <div className="modal-section">
            <div className="modal-section-title">
              <MessageSquare size={14} /> Activity
            </div>
            <div className="comment-input-area">
              <Avatar name={user?.name || 'U'} color={user?.color} size="sm" />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <textarea
                  className="form-input"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment…"
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                />
                {newComment.trim() && (
                  <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={handleAddComment}>
                    Save
                  </button>
                )}
              </div>
            </div>

            <div className="comment-list">
              {[...card.comments].reverse().map((comment) => (
                <div key={comment._id} className="comment-item">
                  <Avatar name={comment.author?.name || 'U'} color={(comment.author as any)?.color} size="sm" />
                  <div className="comment-content">
                    <div>
                      <span className="comment-author">{comment.author?.name}</span>
                      <span className="comment-time">
                        {format(new Date(comment.createdAt), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="modal-sidebar">
          {/* Priority */}
          <div style={{ marginBottom: '1rem' }}>
            <p className="modal-section-title" style={{ marginBottom: '0.5rem' }}>
              <Flag size={12} /> Priority
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  className="modal-action-btn"
                  style={{
                    background: card.priority === opt.value ? `${opt.color}22` : undefined,
                    borderColor: card.priority === opt.value ? `${opt.color}55` : undefined,
                    color: card.priority === opt.value ? opt.color : undefined,
                  }}
                  onClick={() => handlePriorityChange(opt.value)}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: opt.color,
                      display: 'inline-block',
                      flexShrink: 0,
                    }}
                  />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div style={{ marginBottom: '1rem' }}>
            <p className="modal-section-title" style={{ marginBottom: '0.5rem' }}>
              <Calendar size={12} /> Due Date
            </p>
            <input
              type="date"
              className="form-input"
              style={{ fontSize: '0.8rem', padding: '0.4rem 0.6rem' }}
              value={card.dueDate ? format(new Date(card.dueDate), 'yyyy-MM-dd') : ''}
              onChange={handleDueDateChange}
            />
            {card.dueDate && (
              <p
                style={{
                  fontSize: '0.7rem',
                  marginTop: '0.25rem',
                  color: isOverdue ? 'var(--color-danger)' : 'var(--color-text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                {isOverdue && <AlertTriangle size={10} />}
                {isOverdue ? 'Overdue' : format(new Date(card.dueDate), 'MMM d, yyyy')}
              </p>
            )}
          </div>

          {/* Cover Colors */}
          <div style={{ marginBottom: '1rem' }}>
            <p className="modal-section-title" style={{ marginBottom: '0.5rem' }}>
              Cover Color
            </p>
            <div className="color-grid">
              {COVER_COLORS.map((color) => (
                <div
                  key={color}
                  className={`color-swatch ${card.coverColor === color ? 'selected' : ''}`}
                  style={{ background: color }}
                  onClick={() => handleCoverColor(card.coverColor === color ? null : color)}
                />
              ))}
            </div>
          </div>

          {/* Checklist toggle */}
          {card.checklist.length === 0 && (
            <button
              className="modal-action-btn"
              onClick={() => setIsAddingCheck(true)}
            >
              <CheckSquare size={14} /> Add Checklist
            </button>
          )}

          {/* Delete */}
          <button className="modal-action-btn" style={{ color: 'var(--color-danger)', marginTop: '0.5rem' }} onClick={handleDelete}>
            <Trash2 size={14} /> Delete Card
          </button>
        </div>
      </div>
    </Modal>
  );
};
