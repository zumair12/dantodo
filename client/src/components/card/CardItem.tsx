import { Calendar, AlertTriangle, CheckSquare } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { Draggable } from '@hello-pangea/dnd';
import type { Card } from '../../types';
import { useBoardStore } from '../../store/board.store';
import { Avatar } from '../ui/Avatar';

interface CardItemProps {
  card: Card;
  index: number;
}

export const CardItem = ({ card, index }: CardItemProps) => {
  const setActiveCard = useBoardStore((s) => s.setActiveCard);

  const isOverdue = card.dueDate && isPast(new Date(card.dueDate));
  const checkProgress = card.checklist?.length
    ? card.checklist.filter((i) => i.isCompleted).length
    : 0;

  return (
    <Draggable draggableId={card._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`card-item ${snapshot.isDragging ? 'dragging' : ''}`}
          onClick={() => setActiveCard(card._id)}
        >
          {/* Cover */}
          {card.coverColor && (
            <div className="card-cover" style={{ background: card.coverColor }} />
          )}

          <div className="card-body">
            {/* Labels */}
            {card.labels && card.labels.length > 0 && (
              <div className="card-labels">
                {card.labels.map((label) => (
                  <span
                    key={label._id}
                    className="card-label"
                    style={{ background: label.color }}
                    title={label.name}
                  />
                ))}
              </div>
            )}

            {/* Title */}
            <p className="card-title">{card.title}</p>

            {/* Meta */}
            <div className="card-meta">
              {/* Priority */}
              <span
                className={`card-badge card-badge-priority-${card.priority}`}
                style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
              >
                {card.priority}
              </span>

              {/* Due Date */}
              {card.dueDate && (
                <span className={`card-badge card-badge-due ${isOverdue ? 'overdue' : ''}`}>
                  {isOverdue ? <AlertTriangle size={9} /> : <Calendar size={9} />}
                  {format(new Date(card.dueDate), 'MMM d')}
                </span>
              )}

              {/* Checklist progress */}
              {card.checklist && card.checklist.length > 0 && (
                <span
                  className={`card-badge ${checkProgress === card.checklist.length ? 'card-badge-priority-low' : ''}`}
                  style={
                    checkProgress !== card.checklist.length
                      ? { background: 'rgba(100,116,139,0.15)', color: 'var(--color-text-muted)' }
                      : {}
                  }
                >
                  <CheckSquare size={9} />
                  {checkProgress}/{card.checklist.length}
                </span>
              )}

              {/* Assignees */}
              {card.assignees && card.assignees.length > 0 && (
                <div className="card-assignees">
                  {card.assignees.slice(0, 3).map((user) => (
                    <Avatar key={user._id} name={user.name} color={user.color} size="sm" />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};
