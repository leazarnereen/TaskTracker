import React from 'react';
import { Pencil, Trash2, Calendar, CheckCircle2 } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';

const STATUS_LABELS = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };
const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' };

function PriorityDot({ priority }) {
  const colors = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };
  return (
    <span style={{
      display: 'inline-block', width: 7, height: 7, borderRadius: '50%',
      background: colors[priority] || '#9ca3af', flexShrink: 0
    }} />
  );
}

export default function TaskCard({ task, onEdit, onDelete, onToggleComplete }) {
  const isDone = task.status === 'done';
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && !isDone && isPast(dueDate) && !isToday(dueDate);
  const isDueToday = dueDate && isToday(dueDate);

  return (
    <div className={`task-card ${isDone ? 'done-task' : ''}`}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        {/* Complete toggle */}
        <button
          className={`complete-btn ${isDone ? 'completed' : ''}`}
          onClick={() => onToggleComplete(task._id)}
          title={isDone ? 'Mark as incomplete' : 'Mark as complete'}
          style={{ marginTop: 2 }}
        >
          {isDone && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1.5 5L4 7.5L8.5 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <h3 className="task-title" style={{
              fontSize: 14, fontWeight: 600, color: 'var(--text-primary)',
              lineHeight: 1.4, flex: 1, minWidth: 0, wordBreak: 'break-word'
            }}>
              {task.title}
            </h3>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => onEdit(task)}
                title="Edit task"
                style={{ padding: 6 }}
              >
                <Pencil size={13} />
              </button>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => onDelete(task._id)}
                title="Delete task"
                style={{ padding: 6, color: '#ef4444' }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          {task.description && (
            <p style={{
              fontSize: 13, color: 'var(--text-secondary)', marginTop: 4,
              lineHeight: 1.5,
              display: '-webkit-box', WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical', overflow: 'hidden'
            }}>
              {task.description}
            </p>
          )}

          {/* Meta row */}
          <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`badge badge-${task.status}`}>
              {STATUS_LABELS[task.status] || task.status}
            </span>

            <span className={`badge badge-${task.priority}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <PriorityDot priority={task.priority} />
              {PRIORITY_LABELS[task.priority] || task.priority}
            </span>

            {dueDate && (
              <span style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 12, fontWeight: 500,
                color: isOverdue ? '#ef4444' : isDueToday ? '#f59e0b' : 'var(--text-muted)'
              }}>
                <Calendar size={11} />
                {isOverdue ? 'Overdue · ' : isDueToday ? 'Today · ' : ''}
                {format(dueDate, 'MMM d, yyyy')}
              </span>
            )}

            {isDone && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--c-done)' }}>
                <CheckCircle2 size={12} />
                Done
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
