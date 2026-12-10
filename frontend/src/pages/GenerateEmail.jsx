import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useEmailStore } from '../store/emailStore';
import EmailPreview from '../components/EmailPreview';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const TONES = ['Professional', 'Formal', 'Friendly', 'Casual'];
const LENGTHS = ['Short', 'Medium', 'Long'];

export default function GenerateEmail() {
  const [purpose, setPurpose] = useState('');
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Medium');
  const [aiError, setAiError] = useState(null);

  const { token, logout } = useAuthStore();
  const { isGenerating, setIsGenerating, setGeneratedEmail, clearGenerated } =
    useEmailStore();

  useEffect(() => {
    clearGenerated();
  }, [clearGenerated]);

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!purpose.trim()) return;

    setIsGenerating(true);
    setAiError(null);

    try {
      const { data } = await axios.post(
        `${API_URL}/ai/generate`,
        {
          purpose: purpose.trim(),
          recipient: recipient.trim(),
          subject: subject.trim(),
          tone,
          length,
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
        err.response?.data?.message || 'Failed to generate email. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Generate Email</h1>
          <p className="page-subtitle">
            Provide your goal and preferences, and MailMate AI will draft a complete email.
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
        <form onSubmit={handleGenerate} className="card editor-form">
          <div className="form-group">
            <label htmlFor="gen-purpose" className="form-label">
              Email Purpose / Instructions <span className="required">*</span>
            </label>
            <textarea
              id="gen-purpose"
              className="form-textarea"
              rows={6}
              placeholder="e.g., Follow up with the client after yesterday's product demo, thank them for their time, and propose a meeting next Tuesday at 2 PM to discuss pricing."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="gen-recipient" className="form-label">
                Recipient (Optional)
              </label>
              <input
                id="gen-recipient"
                type="text"
                className="form-input"
                placeholder="e.g., Sarah Johnson, VP of Operations"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="gen-subject" className="form-label">
                Subject Hint (Optional)
              </label>
              <input
                id="gen-subject"
                type="text"
                className="form-input"
                placeholder="e.g., Next steps after our demo"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="gen-tone" className="form-label">
                Tone
              </label>
              <select
                id="gen-tone"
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
              <label htmlFor="gen-length" className="form-label">
                Length
              </label>
              <select
                id="gen-length"
                className="form-select"
                value={length}
                onChange={(e) => setLength(e.target.value)}
              >
                {LENGTHS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isGenerating || !purpose.trim()}
          >
            {isGenerating ? (
              <>
                <Loader2 size={18} className="spin-icon" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Generate Email</span>
              </>
            )}
          </button>
        </form>

        <EmailPreview
          onRegenerate={handleGenerate}
          emptyMessage="Fill in the instructions on the left and click Generate Email."
        />
      </div>
    </div>
  );
}
