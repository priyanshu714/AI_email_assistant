import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Sparkles,
  RefreshCw,
  Reply,
  ArrowRight,
  Clock,
  Inbox,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useEmailStore } from '../store/emailStore';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const FEATURE_CARDS = [
  {
    to: '/generate',
    title: 'Generate Email',
    description:
      'Describe your purpose, pick a tone and length, and get a polished email in seconds.',
    icon: Sparkles,
    accent: 'card-icon-indigo',
  },
  {
    to: '/rewrite',
    title: 'Rewrite Email',
    description:
      'Paste an existing draft to improve grammar, clarity, and structure while keeping your meaning.',
    icon: RefreshCw,
    accent: 'card-icon-violet',
  },
  {
    to: '/reply',
    title: 'Generate Reply',
    description:
      'Paste a received email and tell MailMate AI how you want to respond for a context-aware reply.',
    icon: Reply,
    accent: 'card-icon-purple',
  },
];

export default function Dashboard() {
  const { user, token, logout } = useAuthStore();
  const { history, setHistory } = useEmailStore();
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    const loadRecentHistory = async () => {
      setIsLoadingHistory(true);
      try {
        const { data } = await axios.get(`${API_URL}/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setHistory(data.history || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
        }
      } finally {
        setIsLoadingHistory(false);
      }
    };

    if (token) {
      loadRecentHistory();
    }
  }, [token, setHistory, logout]);

  const recentHistory = history.slice(0, 5);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="page-subtitle">
            What would you like to write today? Choose a tool below to get started.
          </p>
        </div>
        <Link to="/generate" className="btn btn-primary">
          <Sparkles size={16} />
          <span>New Email</span>
        </Link>
      </div>

      <section className="feature-grid" aria-label="AI Email Tools">
        {FEATURE_CARDS.map(({ to, title, description, icon: Icon, accent }) => (
          <Link key={to} to={to} className="feature-card">
            <div className={`feature-card-icon ${accent}`}>
              <Icon size={22} />
            </div>
            <h2 className="feature-card-title">{title}</h2>
            <p className="feature-card-desc">{description}</p>
            <span className="feature-card-cta">
              Open tool <ArrowRight size={15} />
            </span>
          </Link>
        ))}
      </section>

      <section className="recent-section">
        <div className="section-header">
          <div className="section-title-group">
            <Clock size={18} />
            <h2>Recent Email History</h2>
          </div>
          <Link to="/history" className="text-link">
            View all
          </Link>
        </div>

        {isLoadingHistory ? (
          <div className="card empty-state">
            <p>Loading recent emails...</p>
          </div>
        ) : recentHistory.length === 0 ? (
          <div className="card empty-state">
            <Inbox size={28} />
            <h3>No emails generated yet</h3>
            <p>Your generated, rewritten, and reply emails will appear here.</p>
          </div>
        ) : (
          <div className="recent-list">
            {recentHistory.map((item) => (
              <Link to="/history" key={item._id} className="recent-item">
                <div className="recent-item-main">
                  <div className="recent-item-badges">
                    <span className="badge badge-indigo">
                      {item.operationType}
                    </span>
                    <span className="badge badge-neutral">{item.tone}</span>
                  </div>
                  <h3 className="recent-item-subject">{item.subject}</h3>
                  <p className="recent-item-snippet">
                    {item.generatedContent.slice(0, 120)}
                    {item.generatedContent.length > 120 ? '...' : ''}
                  </p>
                </div>
                <span className="recent-item-date">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
