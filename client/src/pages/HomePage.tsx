import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Star, Kanban, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useBoardsStore } from '../store/boards.store';
import { useAuthStore } from '../store/auth.store';
import { Modal } from '../components/ui/Modal';

const BOARD_BACKGROUNDS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#06b6d4',
];

export const HomePage = () => {
  const { boards, isLoading, fetchBoards, createBoard, toggleStar } = useBoardsStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedBg, setSelectedBg] = useState(BOARD_BACKGROUNDS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      toast.error('Board title is required');
      return;
    }
    setIsCreating(true);
    try {
      const board = await createBoard({ title: newTitle.trim(), description: newDesc, background: selectedBg });
      toast.success('Board created!');
      setIsCreateOpen(false);
      setNewTitle('');
      setNewDesc('');
      navigate(`/board/${board._id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create board');
    } finally {
      setIsCreating(false);
    }
  };

  const filteredBoards = boards.filter((b) =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const starredBoards = filteredBoards.filter((b) => b.isStarred);
  const otherBoards = filteredBoards.filter((b) => !b.isStarred);

  return (
    <>
      <div className="app-header">
        <h1 style={{ fontSize: '1rem', fontWeight: 700, flex: 1 }}>
          👋 Welcome back, {user?.name?.split(' ')[0]}
        </h1>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
            }}
          />
          <input
            className="form-input"
            placeholder="Search boards…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.25rem', width: 220, height: 36 }}
          />
          {searchQuery && (
            <button
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
              }}
              onClick={() => setSearchQuery('')}
            >
              <X size={12} />
            </button>
          )}
        </div>

        <button id="create-board-btn" className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
          <Plus size={16} /> New Board
        </button>
      </div>

      <div className="app-content">
        {isLoading ? (
          <div style={{ padding: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.25rem' }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 140, borderRadius: 'var(--radius-lg)' }} />
              ))}
            </div>
          </div>
        ) : boards.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Kanban size={28} />
            </div>
            <p className="empty-state-title">No boards yet</p>
            <p className="empty-state-desc">
              Create your first board to start organizing your projects
            </p>
            <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
              <Plus size={16} /> Create your first board
            </button>
          </div>
        ) : (
          <>
            {starredBoards.length > 0 && (
              <section style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Star size={16} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                  <h2 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                    STARRED BOARDS
                  </h2>
                </div>
                <div className="boards-grid">
                  {starredBoards.map((board) => (
                    <BoardCard
                      key={board._id}
                      board={board}
                      onClick={() => navigate(`/board/${board._id}`)}
                      onStar={(e) => {
                        e.stopPropagation();
                        toggleStar(board._id);
                      }}
                    />
                  ))}
                </div>
              </section>
            )}

            <section>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Kanban size={16} style={{ color: 'var(--color-text-muted)' }} />
                <h2 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                  ALL BOARDS
                </h2>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', background: 'var(--color-bg-hover)', borderRadius: 'var(--radius-full)', padding: '0.1rem 0.5rem' }}>
                  {otherBoards.length}
                </span>
              </div>
              {otherBoards.length === 0 && searchQuery ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  No boards match "{searchQuery}"
                </p>
              ) : (
                <div className="boards-grid">
                  {/* Create New Board Card */}
                  <div
                    className="board-card"
                    style={{
                      background: 'var(--color-bg-secondary)',
                      border: '1.5px dashed var(--color-border-hover)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                    onClick={() => setIsCreateOpen(true)}
                  >
                    <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                      <Plus size={24} style={{ margin: '0 auto 0.5rem' }} />
                      <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>Create new board</p>
                    </div>
                  </div>

                  {otherBoards.map((board) => (
                    <BoardCard
                      key={board._id}
                      board={board}
                      onClick={() => navigate(`/board/${board._id}`)}
                      onStar={(e) => {
                        e.stopPropagation();
                        toggleStar(board._id);
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Create Board Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} size="sm">
        <div style={{ padding: '1.5rem' }}>
          <h2 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1.125rem' }}>
            Create New Board
          </h2>

          {/* Preview */}
          <div
            style={{
              height: 80,
              borderRadius: 'var(--radius-md)',
              background: selectedBg,
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white', opacity: 0.8 }}>
              {newTitle || 'Board Preview'}
            </span>
          </div>

          {/* Color */}
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label">Background Color</label>
            <div className="color-grid">
              {BOARD_BACKGROUNDS.map((color) => (
                <div
                  key={color}
                  className={`color-swatch ${selectedBg === color ? 'selected' : ''}`}
                  style={{ background: color }}
                  onClick={() => setSelectedBg(color)}
                />
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label" htmlFor="board-title">
              Board Title <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              id="board-title"
              className="form-input"
              placeholder="e.g. Product Roadmap"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label className="form-label">Description (optional)</label>
            <textarea
              className="form-input"
              placeholder="What is this board for?"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              rows={2}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCreate} disabled={isCreating}>
              {isCreating ? <div className="spinner" /> : 'Create Board'}
            </button>
            <button className="btn btn-ghost" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

// ─── Board Card Sub-component ──────────────────────────────────────────────────
interface BoardCardProps {
  board: any;
  onClick: () => void;
  onStar: (e: React.MouseEvent) => void;
}

const BoardCard = ({ board, onClick, onStar }: BoardCardProps) => (
  <div className="board-card" onClick={onClick}>
    <div className="board-card-bg" style={{ background: board.background }} />
    <div className="board-card-overlay" />
    <div className="board-card-content">
      <h3 className="board-card-title">{board.title}</h3>
      {board.description && (
        <p className="board-card-meta truncate">{board.description}</p>
      )}
    </div>
    <button
      className="board-card-star"
      onClick={onStar}
      title={board.isStarred ? 'Unstar' : 'Star'}
    >
      <Star
        size={13}
        style={{
          color: board.isStarred ? '#f59e0b' : 'white',
          fill: board.isStarred ? '#f59e0b' : 'transparent',
        }}
      />
    </button>
  </div>
);
