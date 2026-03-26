import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { tasksAPI } from '../utils/api';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'todo', label: 'To Do' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'done', label: 'Done' }
];

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All Priority' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' }
];

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'updatedAt', label: 'Last Updated' }
];

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  // Filters & Sort
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteTaskId, setDeleteTaskId] = useState(null);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        sortBy,
        sortOrder,
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(priorityFilter !== 'all' && { priority: priorityFilter }),
        ...(debouncedSearch && { search: debouncedSearch })
      };
      const { data } = await tasksAPI.getAll(params);
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, statusFilter, priorityFilter, debouncedSearch]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [statusFilter, priorityFilter, sortBy, sortOrder]);

  const handleToggleComplete = async (taskId) => {
    try {
      await tasksAPI.toggleComplete(taskId);
      fetchTasks();
    } catch {
      toast.error('Failed to update task');
    }
  };

  const toggleSortOrder = () => setSortOrder(p => p === 'asc' ? 'desc' : 'asc');

  const completedCount = tasks.filter(t => t.status === 'done').length;
  const pendingCount = tasks.filter(t => t.status !== 'done').length;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            {pagination.total} total · {pendingCount} pending · {completedCount} completed (this page)
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Filters bar */}
      <div className="filters-bar">
        <div className="search-input-wrapper">
          <Search size={15} />
          <input
            className="form-input search-input"
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{ width: 'auto', minWidth: 130 }}
        >
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <select
          className="form-select"
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
          style={{ width: 'auto', minWidth: 130 }}
        >
          {PRIORITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <SlidersHorizontal size={15} style={{ color: 'var(--text-muted)' }} />
          <select
            className="form-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ width: 'auto', minWidth: 140 }}
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button
            className="btn btn-secondary btn-icon"
            onClick={toggleSortOrder}
            title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            style={{ padding: '9px 10px' }}
          >
            <ArrowUpDown size={14} style={{ transform: sortOrder === 'asc' ? 'scaleY(-1)' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <div className="loader" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">
            {debouncedSearch || statusFilter !== 'all' || priorityFilter !== 'all'
              ? 'No tasks match your filters'
              : 'No tasks yet'}
          </div>
          <div className="empty-state-sub">
            {debouncedSearch || statusFilter !== 'all' || priorityFilter !== 'all'
              ? 'Try clearing your filters'
              : 'Create your first task to get started'}
          </div>
          {!debouncedSearch && statusFilter === 'all' && priorityFilter === 'all' && (
            <button
              className="btn btn-primary"
              style={{ marginTop: 20 }}
              onClick={() => setShowCreateModal(true)}
            >
              <Plus size={15} /> Create Task
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={setEditTask}
              onDelete={setDeleteTaskId}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="pagination">
          <span className="pagination-info">
            Showing {((pagination.page - 1) * pagination.limit) + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} tasks
          </span>
          <div className="pagination-buttons">
            <button
              className="page-btn"
              onClick={() => setPage(p => p - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft size={14} />
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === pagination.totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) => p === '...' ? (
                <span key={`dots-${i}`} style={{ padding: '0 4px', color: 'var(--text-muted)', fontSize: 13 }}>…</span>
              ) : (
                <button
                  key={p}
                  className={`page-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))
            }

            <button
              className="page-btn"
              onClick={() => setPage(p => p + 1)}
              disabled={page >= pagination.totalPages}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <TaskModal
          task={null}
          onClose={() => setShowCreateModal(false)}
          onSaved={fetchTasks}
        />
      )}

      {editTask && (
        <TaskModal
          task={editTask}
          onClose={() => setEditTask(null)}
          onSaved={fetchTasks}
        />
      )}

      {deleteTaskId && (
        <DeleteConfirmModal
          taskId={deleteTaskId}
          onClose={() => setDeleteTaskId(null)}
          onDeleted={fetchTasks}
        />
      )}
    </div>
  );
}
