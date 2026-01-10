import { useState, useRef, useEffect } from 'react';
import { Plus, MoreHorizontal, Trash2, X } from 'lucide-react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import type { List } from '../../types';
import { useBoardStore } from '../../store/board.store';
import { CardItem } from '../card/CardItem';
import { Dropdown } from '../ui/Dropdown';

interface ListColumnProps {
  list: List;
  index: number;
}

export const ListColumn = ({ list, index }: ListColumnProps) => {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(list.title);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const { addCard, updateList, deleteList } = useBoardStore();

  useEffect(() => {
    if (isAddingCard && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isAddingCard]);

  const handleAddCard = async () => {
    const trimmed = newCardTitle.trim();
    if (!trimmed) return;
    await addCard(trimmed, list._id);
    setNewCardTitle('');
    setIsAddingCard(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddCard();
    }
    if (e.key === 'Escape') {
      setIsAddingCard(false);
      setNewCardTitle('');
    }
  };

  const handleTitleSave = async () => {
    const trimmed = titleValue.trim();
    if (!trimmed || trimmed === list.title) {
      setTitleValue(list.title);
      setIsEditingTitle(false);
      return;
    }
    await updateList(list._id, { title: trimmed });
    setIsEditingTitle(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${list.title}" and all its cards?`)) return;
    await deleteList(list._id);
    setIsMenuOpen(false);
  };

  return (
    <Draggable draggableId={`list-${list._id}`} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`list-column ${snapshot.isDragging ? 'dragging' : ''}`}
        >
          {/* List Header */}
          <div className="list-header" {...provided.dragHandleProps}>
            {isEditingTitle ? (
              <input
                ref={titleInputRef}
                className="list-title-input"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleSave();
                  if (e.key === 'Escape') {
                    setTitleValue(list.title);
                    setIsEditingTitle(false);
                  }
                }}
                autoFocus
              />
            ) : (
              <span
                className="list-title-input"
                onClick={() => setIsEditingTitle(true)}
                style={{ cursor: 'text' }}
              >
                {list.title}
              </span>
            )}

            <span className="list-card-count">{list.cards.length}</span>

            <div className="dropdown" style={{ position: 'relative' }}>
              <button
                className="btn btn-ghost btn-icon"
                style={{ width: 28, height: 28, padding: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen((o) => !o);
                }}
              >
                <MoreHorizontal size={14} />
              </button>
              <Dropdown isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
                <div
                  className="dropdown-item"
                  onClick={() => {
                    setIsAddingCard(true);
                    setIsMenuOpen(false);
                  }}
                >
                  <Plus size={14} /> Add Card
                </div>
                <div className="dropdown-divider" />
                <div className="dropdown-item danger" onClick={handleDelete}>
                  <Trash2 size={14} /> Delete List
                </div>
              </Dropdown>
            </div>
          </div>

          {/* Cards Area */}
          <Droppable droppableId={list._id} type="CARD">
            {(drop, dropSnapshot) => (
              <div
                ref={drop.innerRef}
                {...drop.droppableProps}
                className="list-cards list-cards-droppable"
                style={{
                  background: dropSnapshot.isDraggingOver
                    ? 'rgba(99, 102, 241, 0.05)'
                    : 'transparent',
                  borderRadius: 'var(--radius-md)',
                  transition: 'background 0.2s ease',
                  paddingBottom: '0.25rem',
                }}
              >
                {list.cards.map((card, cardIndex) => (
                  <CardItem key={card._id} card={card} index={cardIndex} />
                ))}
                {drop.placeholder}
              </div>
            )}
          </Droppable>

          {/* Add Card */}
          <div className="list-footer">
            {isAddingCard ? (
              <div className="add-item-form">
                <textarea
                  ref={textareaRef}
                  className="add-item-textarea"
                  placeholder="Enter card title…"
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={2}
                />
                <div className="add-item-actions">
                  <button className="btn btn-primary btn-sm" onClick={handleAddCard}>
                    Add Card
                  </button>
                  <button
                    className="btn btn-ghost btn-icon"
                    style={{ width: 30, height: 30 }}
                    onClick={() => {
                      setIsAddingCard(false);
                      setNewCardTitle('');
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <button className="add-item-btn" onClick={() => setIsAddingCard(true)}>
                <Plus size={14} />
                Add a card
              </button>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};
