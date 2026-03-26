import React, { useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { tasksAPI } from '../utils/api';

export default function DeleteConfirmModal({ taskId, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await tasksAPI.delete(taskId);
      toast.success('Task deleted');
      onDeleted();
      onClose();
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 400 }}>
        <div style={{ textAlign: 'center', padding: '8px 0 24px' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'rgba(239,68,68,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <AlertTriangle size={22} color="#ef4444" />
          </div>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700,
            color: 'var(--text-primary)', marginBottom: 8
          }}>
            Delete Task
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Are you sure you want to delete this task? This action cannot be undone.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={loading} style={{ flex: 1 }}>
            {loading ? <Loader2 size={14} className="spin" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
