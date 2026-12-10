import { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useEmailStore } from '../store/emailStore';
import EmailPreview from '../components/EmailPreview';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const TONES = ['Professional', 'Formal', 'Friendly', 'Casual'];

export default function RewriteEmail() {
  const [originalEmail, setOriginalEmail] = useState('');
  const [tone, setTone] = useState('Professional');
  const [instructions, setInstructions] = useState('');
  const [aiError, setAiError] = useState(null);

  const { token, logout } = useAuthStore();
  const { isGenerating, setIsGenerating, setGeneratedEmail, clearGenerated } =
    useEmailStore();

  useEffect(() => {
    clearGenerated();
  }, [clearGenerated]);

  const handleRewrite = async (e) => {
    if (e) e.preventDefault();
    if (!originalEmail.trim()) return;

    setIsGenerating(true);
    setAiError(null);

    try {
      const { data } = await axios.post(
        `${API_URL}/ai/rewrite`,
        {
          originalEmail: originalEmail.trim(),
          tone,
          instructions: instructions.trim(),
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
        err.response?.data?.message || 'Failed to rewrite email. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rewrite Email</h1>
          <p className="page-subtitle">
            Polish grammar, clarity, and tone while preserving your original message.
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
        <form onSubmit={handleRewrite} className="card editor-form">
          <div className="form-group">
            <label htmlFor="rewrite-original" className="form-label">
              Original Email <span className="required">*</span>
            </label>
            <textarea
              id="rewrite-original"
              className="form-textarea"
              rows={8}
              placeholder="Paste the email draft you want to improve..."
              value={originalEmail}
              onChange={(e) => setOriginalEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rewrite-tone" className="form-label">
              Target Tone
            </label>
            <select
              id="rewrite-tone"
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

          <div className="form-group">
            <label htmlFor="rewrite-instructions" className="form-label">
              Additional Instructions (Optional)
            </label>
            <input
              id="rewrite-instructions"
              type="text"
              className="form-input"
              placeholder="e.g., Make it more concise and emphasize the Friday deadline"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isGenerating || !originalEmail.trim()}
          >
            {isGenerating ? (
              <>
                <Loader2 size={18} className="spin-icon" />
                <span>Rewriting...</span>
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                <span>Rewrite Email</span>
              </>
            )}
          </button>
        </form>

        <EmailPreview
          onRegenerate={handleRewrite}
          emptyMessage="Paste your draft on the left and click Rewrite Email."
        />
      </div>
    </div>
  );
}
