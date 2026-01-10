import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useBoardStore } from '../../store/board.store';

export const AddListColumn = () => {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const { addList } = useBoardStore();

  const handleAdd = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    await addList(trimmed);
    setTitle('');
    setIsAdding(false);
  };

  if (isAdding) {
    return (
      <div className="add-list-column">
        <div className="add-list-form">
          <input
            className="form-input"
            placeholder="List name…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') {
                setIsAdding(false);
                setTitle('');
              }
            }}
            autoFocus
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary btn-sm" onClick={handleAdd}>
              Add List
            </button>
            <button
              className="btn btn-ghost btn-icon"
              style={{ width: 30, height: 30 }}
              onClick={() => {
                setIsAdding(false);
                setTitle('');
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="add-list-column">
      <button className="add-list-trigger" onClick={() => setIsAdding(true)}>
        <Plus size={16} />
        Add another list
      </button>
    </div>
  );
};
