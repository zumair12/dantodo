import { useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, type DropResult } from '@hello-pangea/dnd';
import { Star, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useBoardStore } from '../store/board.store';
import { useBoardsStore } from '../store/boards.store';
import { ListColumn } from '../components/board/ListColumn';
import { AddListColumn } from '../components/board/AddListColumn';
import { CardModal } from '../components/card/CardModal';
import type { List } from '../types';

export const BoardPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { board, lists, isLoading, error, fetchBoard, clearBoard, setLists, moveCard, syncListReorder, activeCardId, setActiveCard } =
    useBoardStore();
  const { toggleStar } = useBoardsStore();

  useEffect(() => {
    if (id) fetchBoard(id);
    return () => clearBoard();
  }, [id]);

  const handleDragEnd = useCallback(
    async (result: DropResult) => {
      const { destination, source, type } = result;

      if (!destination) return;
      if (destination.droppableId === source.droppableId && destination.index === source.index) return;

      // ─── LIST REORDER ────────────────────────────────────────────
      if (type === 'LIST') {
        const reordered = Array.from(lists);
        const [removed] = reordered.splice(source.index, 1);
        reordered.splice(destination.index, 0, removed);
        setLists(reordered);
        // Sync to server asynchronously
        try {
          await syncListReorder(reordered.map((l) => l._id));
        } catch {
          toast.error('Failed to reorder lists');
        }
        return;
      }

      // ─── CARD MOVE ───────────────────────────────────────────────
      const sourceList = lists.find((l) => l._id === source.droppableId);
      const destList = lists.find((l) => l._id === destination.droppableId);
      if (!sourceList || !destList) return;

      const sourceCards = Array.from(sourceList.cards);
      const destCards = source.droppableId === destination.droppableId
        ? sourceCards
        : Array.from(destList.cards);

      const [movedCard] = sourceCards.splice(source.index, 1);
      destCards.splice(destination.index, 0, movedCard);

      // Optimistic update
      const newLists: List[] = lists.map((l) => {
        if (l._id === source.droppableId && l._id === destination.droppableId) {
          return { ...l, cards: destCards };
        }
        if (l._id === source.droppableId) return { ...l, cards: sourceCards };
        if (l._id === destination.droppableId) return { ...l, cards: destCards };
        return l;
      });

      setLists(newLists);

      // Sync to server
      try {
        await moveCard(movedCard._id, source.droppableId, destination.droppableId, newLists);
      } catch {
        toast.error('Failed to move card');
        fetchBoard(id!); // Rollback
      }
    },
    [lists, setLists, moveCard, syncListReorder, fetchBoard, id]
  );

  // Find active card and its list title
  // Card data is fetched inside CardModal by ID
  const activeListTitle = lists.find((l) => l.cards.some((c) => c._id === activeCardId))?.title || '';

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div className="spinner" style={{ width: 32, height: 32, borderTopColor: 'var(--color-brand)', borderWidth: 3 }} />
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Loading board…</p>
      </div>
    );
  }

  if (error || !board) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">Board not found</p>
        <p className="empty-state-desc">{error}</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div
      className="board-view"
      style={{
        background: `linear-gradient(135deg, ${board.background}22 0%, var(--color-bg-primary) 60%)`,
      }}
    >
      {/* Board Header */}
      <div className="board-header" style={{ background: `${board.background}15`, backdropFilter: 'blur(8px)' }}>
        <button className="btn btn-ghost btn-icon" onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
        </button>

        <div
          style={{ width: 12, height: 12, borderRadius: 3, background: board.background, flexShrink: 0 }}
        />

        <h1 className="board-title-editable">{board.title}</h1>

        <button
          className="btn btn-ghost btn-icon"
          onClick={() => toggleStar(board._id)}
          title={board.isStarred ? 'Unstar' : 'Star board'}
        >
          <Star
            size={16}
            style={{
              color: board.isStarred ? '#f59e0b' : 'var(--color-text-muted)',
              fill: board.isStarred ? '#f59e0b' : 'transparent',
              transition: 'all 0.2s',
            }}
          />
        </button>

        <div style={{ marginLeft: 'auto', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {lists.length} lists · {lists.reduce((acc, l) => acc + l.cards.length, 0)} cards
        </div>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="board" type="LIST" direction="horizontal">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="lists-container"
            >
              {lists.map((list, index) => (
                <ListColumn key={list._id} list={list} index={index} />
              ))}
              {provided.placeholder}
              <AddListColumn />
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Card Modal */}
      {activeCardId && (
        <CardModal
          cardId={activeCardId}
          listTitle={activeListTitle}
          onClose={() => setActiveCard(null)}
        />
      )}
    </div>
  );
};
