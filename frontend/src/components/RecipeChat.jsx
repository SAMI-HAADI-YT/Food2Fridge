import { useState } from 'react';
import { Send, Bookmark, Loader2 } from 'lucide-react';
import api from '../api/axios';

export default function RecipeChat({ recipeTitle, onSave }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/api/recipe/followup', {
        recipeTitle,
        question: input,
        previousContext: messages,
      });
      setMessages([...newMessages, { role: 'assistant', content: res.data.answer }]);
    } catch (err) {
      setMessages([...newMessages, { role: 'assistant', content: 'Sorry, I couldn\'t get an answer. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChat = async () => {
    try {
      await onSave?.({
        title: `Chat about ${recipeTitle}`,
        type: 'chat',
        content: JSON.stringify(messages),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-700">Ask about this recipe</h4>
        {messages.length > 0 && (
          <button
            onClick={handleSaveChat}
            className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg transition-all ${
              saved
                ? 'bg-green-50 text-green-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Bookmark className={`w-3 h-3 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'Saved!' : 'Save Chat'}
          </button>
        )}
      </div>

      {/* Messages */}
      {messages.length > 0 && (
        <div className="max-h-64 overflow-y-auto space-y-2 p-3 bg-gray-50 rounded-xl">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                  msg.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-md'
                    : 'bg-white border border-gray-200 text-gray-700 rounded-bl-md'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 px-3 py-2 rounded-xl rounded-bl-md">
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Input */}
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about substitutions, allergies, tips..."
          className="input-field flex-1 text-sm"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="btn-primary px-3 py-2"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
