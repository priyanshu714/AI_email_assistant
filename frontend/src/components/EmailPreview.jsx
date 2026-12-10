import { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Edit3,
  RotateCcw,
  Save,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useEmailStore } from '../store/emailStore';

export default function EmailPreview({
  onRegenerate,
  emptyMessage = 'Your AI-crafted email will appear here.',
}) {
  const { generatedEmail, isGenerating, updateGeneratedEmail } = useEmailStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editSubject, setEditSubject] = useState('');
  const [editBody, setEditBody] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (generatedEmail) {
      setEditSubject(generatedEmail.subject || '');
      setEditBody(generatedEmail.body || '');
      setIsEditing(false);
    }
  }, [generatedEmail]);

  const handleCopy = async () => {
    if (!generatedEmail) return;
    const text = `Subject: ${generatedEmail.subject}\n\n${generatedEmail.body}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveEdit = () => {
    updateGeneratedEmail({
      subject: editSubject.trim() || generatedEmail.subject,
      body: editBody,
    });
    setIsEditing(false);
  };

  if (isGenerating) {
    return (
      <div className="preview-card preview-loading">
        <Loader2 size={32} className="spin-icon" />
        <h3>Crafting your email...</h3>
        <p>MailMate AI is composing a tailored message for you.</p>
      </div>
    );
  }

  if (!generatedEmail) {
    return (
      <div className="preview-card preview-empty">
        <div className="preview-empty-icon">
          <Sparkles size={24} />
        </div>
        <h3>Ready when you are</h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="preview-card">
      <div className="preview-header">
        <div className="preview-meta">
          <span className="badge badge-indigo">{generatedEmail.tone}</span>
          <span className="badge badge-neutral">
            {generatedEmail.operationType?.toUpperCase()}
          </span>
        </div>
        <div className="preview-actions">
          {isEditing ? (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleSaveEdit}
            >
              <Save size={15} />
              <span>Save</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setIsEditing(true)}
            >
              <Edit3 size={15} />
              <span>Edit</span>
            </button>
          )}
          {onRegenerate && (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={onRegenerate}
            >
              <RotateCcw size={15} />
              <span>Regenerate</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleCopy}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div className="preview-content">
        <div className="preview-subject-row">
          <span className="preview-label">Subject</span>
          {isEditing ? (
            <input
              type="text"
              className="form-input"
              value={editSubject}
              onChange={(e) => setEditSubject(e.target.value)}
            />
          ) : (
            <h3 className="preview-subject">{generatedEmail.subject}</h3>
          )}
        </div>

        <div className="preview-body-row">
          <span className="preview-label">Body</span>
          {isEditing ? (
            <textarea
              className="form-textarea preview-edit-textarea"
              rows={12}
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
            />
          ) : (
            <div className="preview-body">{generatedEmail.body}</div>
          )}
        </div>
      </div>
    </div>
  );
}
