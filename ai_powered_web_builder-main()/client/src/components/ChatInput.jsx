import { useEffect, useRef, useState } from 'react';

const QUICK_PROMPTS = [
  'Modern portfolio',
  'AI SaaS landing page',
  'Luxury restaurant',
  'Ecommerce product page',
  'Dashboard analytics UI',
  'Mobile-first app landing page'
];

function ChatInput({ onSend, loading, disabled }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
  }, [input]);

  const handleSubmit = () => {
    if (!input.trim() || loading || disabled) return;
    onSend(input.trim());
    setInput('');
  };

  const handleQuickPrompt = (prompt) => {
    if (loading || disabled) return;
    onSend(prompt);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="chat-input-shell">
      <div className="chat-input-toolbar">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="chat-input-chip"
            onClick={() => handleQuickPrompt(prompt)}
            disabled={loading || disabled}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="chat-input-container">
        <textarea
          ref={textareaRef}
          className="chat-input-textarea"
          placeholder="Describe what you want to build..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading || disabled}
          rows={1}
        />
        <button
          className="chat-send-btn"
          onClick={handleSubmit}
          disabled={!input.trim() || loading || disabled}
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </div>
  );
}

export default ChatInput;