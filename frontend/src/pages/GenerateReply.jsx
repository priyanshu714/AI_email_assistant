import { useState, useEffect } from 'react';
import axios from 'axios';
import { Reply, AlertCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useEmailStore } from '../store/emailStore';
import EmailPreview from '../components/EmailPreview';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const TONES = ['Professional', 'Formal', 'Friendly', 'Casual'];

export default function GenerateReply() {
  const [receivedEmail, setReceivedEmail] = useState('');
  const [instructions, setInstructions] = useState('');
  const [tone, setTone] = useState('Professional');
  const [aiError, setAiError] = useState(null);

  const { token, logout } = useAuthStore();
  const { isGenerating, setIsGenerating, setGeneratedEmail, clearGenerated } =
    useEmailStore();

  useEffect(() => {
    clearGenerated();
  }, [clearGenerated]);

  const handleReply = async (e) => {
    if (e) e.preventDefault();
    if (!receivedEmail.trim() || !instructions.trim()) return;

    setIsGenerating(true);
    setAiError(null);

    try {
      const { data } = await axios.post(
        `${API_URL}/ai/reply`,
        {
          receivedEmail: receivedEmail.trim(),
          instructions: instructions.trim(),
          tone,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setGeneratedEmail(data.email);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      }
      setAiError(
        err.response?.data?.message || 'Failed to generate reply. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Generate Reply</h1>
          <p className="page-subtitle">
            Paste the email you received and tell MailMate AI how you want to respond.
          </p>
        </div>
      </div>

      {aiError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{aiError}</span>
        </div>
      )}

      <div className="editor-grid">
        <form onSubmit={handleReply} className="card editor-form">
          <div className="form-group">
            <label htmlFor="reply-received" className="form-label">
              Received Email <span className="required">*</span>
            </label>
            <textarea
              id="reply-received"
              className="form-textarea"
              rows={6}
              placeholder="Paste the email you received..."
              value={receivedEmail}
              onChange={(e) => setReceivedEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reply-instructions" className="form-label">
              How do you want to respond? <span className="required">*</span>
            </label>
            <textarea
              id="reply-instructions"
              className="form-textarea"
              rows={4}
              placeholder="e.g., Politely decline the Thursday slot, suggest Monday at 10 AM instead, and confirm the agenda looks great."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reply-tone" className="form-label">
              Tone
            </label>
            <select
              id="reply-tone"
              className="form-select"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isGenerating || !receivedEmail.trim() || !instructions.trim()}
          >
            {isGenerating ? (
              <>
                <Loader2 size={18} className="spin-icon" />
                <span>Drafting reply...</span>
              </>
            ) : (
              <>
                <Reply size={18} />
                <span>Generate Reply</span>
              </>
            )}
          </button>
        </form>

        <EmailPreview
          onRegenerate={handleReply}
          emptyMessage="Paste the incoming email and your response notes to generate a reply."
        />
      </div>
    </div>
  );
}
