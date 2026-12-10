import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Trash2,
  Copy,
  Check,
  Inbox,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useEmailStore } from '../store/emailStore';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const FILTER_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'generate', label: 'Generated' },
  { value: 'rewrite', label: 'Rewritten' },
  { value: 'reply', label: 'Replies' },
];

export default function History() {
  const { token, logout } = useAuthStore();
  const { history, setHistory, removeHistoryItem } = useEmailStore();

  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      setIsLoadingHistory(true);
      setHistoryError(null);
      try {
        const { data } = await axios.get(`${API_URL}/history`, {
          headers: { Authorization: `Bearer ${token}` },
          params: filterType ? { type: filterType } : {},
        });
        setHistory(data.history || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
        }
        setHistoryError(
          err.response?.data?.message || 'Failed to load email history.'
        );
      } finally {
        setIsLoadingHistory(false);
      }
    };

    if (token) {
      loadHistory();
    }
  }, [token, filterType, setHistory, logout]);

  useEffect(() => {
    if (history.length > 0 && !selectedItem) {
      setSelectedItem(history[0]);
    } else if (selectedItem && !history.some((h) => h._id === selectedItem._id)) {
      setSelectedItem(history[0] || null);
    }
  }, [history, selectedItem]);

  const handleCopy = async (item) => {
    const text = `Subject: ${item.subject}\n\n${item.generatedContent}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(item._id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    setHistoryError(null);
    try {
      await axios.delete(`${API_URL}/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      removeHistoryItem(id);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      }
      setHistoryError(
        err.response?.data?.message || 'Failed to delete history item.'
      );
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Email History</h1>
          <p className="page-subtitle">
            View, copy, or remove your previously generated emails.
          </p>
        </div>
        <div className="filter-tabs" role="tablist" aria-label="Filter email history">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`filter-tab ${filterType === opt.value ? 'filter-tab-active' : ''}`}
              onClick={() => setFilterType(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {historyError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{historyError}</span>
        </div>
      )}

      {isLoadingHistory ? (
        <div className="card empty-state">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading your email history...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="card empty-state">
          <Inbox size={32} />
          <h3>No saved emails found</h3>
          <p>Emails you generate, rewrite, or reply to will be saved here automatically.</p>
        </div>
      ) : (
        <div className="history-grid">
          <div className="history-list">
            {history.map((item) => (
              <div
                key={item._id}
                role="button"
                tabIndex={0}
                className={`history-card ${
                  selectedItem?._id === item._id ? 'history-card-active' : ''
                }`}
                onClick={() => setSelectedItem(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedItem(item);
                }}
              >
                <div className="history-card-top">
                  <div className="recent-item-badges">
                    <span className="badge badge-indigo">{item.operationType}</span>
                    <span className="badge badge-neutral">{item.tone}</span>
                  </div>
                  <span className="history-date">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="history-subject">{item.subject}</h3>
                <p className="history-snippet">
                  {item.generatedContent.slice(0, 90)}
                  {item.generatedContent.length > 90 ? '...' : ''}
                </p>
              </div>
            ))}
          </div>

          {selectedItem && (
            <div className="card history-detail">
              <div className="preview-header">
                <div className="preview-meta">
                  <span className="badge badge-indigo">
                    {selectedItem.operationType.toUpperCase()}
                  </span>
                  <span className="badge badge-neutral">{selectedItem.tone}</span>
                </div>
                <div className="preview-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => handleCopy(selectedItem)}
                  >
                    {copiedId === selectedItem._id ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )}
                    <span>{copiedId === selectedItem._id ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(selectedItem._id)}
                  >
                    <Trash2 size={15} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="preview-content">
                <div className="preview-subject-row">
                  <span className="preview-label">Subject</span>
                  <h3 className="preview-subject">{selectedItem.subject}</h3>
                </div>
                <div className="preview-body-row">
                  <span className="preview-label">Generated Email</span>
                  <div className="preview-body">{selectedItem.generatedContent}</div>
                </div>
                <div className="history-prompt-box">
                  <span className="preview-label">Original Prompt / Input</span>
                  <p className="history-prompt-text">{selectedItem.prompt}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
