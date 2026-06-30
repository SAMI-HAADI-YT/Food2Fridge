import { useState, useEffect } from 'react';
import {
  Bookmark, Trash2, Search, ChevronDown, ChevronUp,
  UtensilsCrossed, MessageCircle, ChefHat, Loader2
} from 'lucide-react';
import api from '../api/axios';

const typeIcons = {
  recipe: UtensilsCrossed,
  chat: MessageCircle,
  cooking: ChefHat,
};

const typeColors = {
  recipe: 'bg-accent-100 text-accent-700',
  chat: 'bg-blue-100 text-blue-700',
  cooking: 'bg-green-100 text-green-700',
};

export default function Saves() {
  const [sessions, setSessions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchSaves(1);
  }, []);

  const fetchSaves = async (page, searchTerm = search) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/saves?page=${page}&limit=10&search=${searchTerm}`);
      setSessions(res.data.sessions);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSaves(1, search);
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await api.delete(`/api/saves/${id}`);
      setSessions((prev) => prev.filter((s) => s._id !== id));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const renderContent = (session) => {
    try {
      const parsed = JSON.parse(session.content);
      if (session.type === 'chat' && Array.isArray(parsed)) {
        return (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {parsed.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                  msg.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-700 rounded-bl-md'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
        );
      }
      if (session.type === 'recipe' && parsed.title) {
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">{parsed.description}</p>
            {parsed.ingredients && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Ingredients:</p>
                <div className="flex flex-wrap gap-1">
                  {parsed.ingredients.map((ing, i) => (
                    <span key={i} className="badge bg-gray-100 text-gray-600 text-xs">
                      {ing.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {parsed.steps && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Steps:</p>
                <ol className="list-decimal list-inside text-sm text-gray-600 space-y-0.5">
                  {parsed.steps.map((step, i) => (
                    <li key={i} className="text-xs">{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        );
      }
      return <pre className="text-xs text-gray-600 whitespace-pre-wrap max-h-48 overflow-y-auto">{JSON.stringify(parsed, null, 2)}</pre>;
    } catch {
      return <p className="text-sm text-gray-600">{session.content}</p>;
    }
  };

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-teal-500" />
              Your Saves
            </h1>
            <p className="text-gray-500 mt-1">
              {pagination.total} saved session{pagination.total !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saves..."
              className="input-field pl-10 text-sm"
            />
          </div>
          <button type="submit" className="btn-secondary text-sm">Search</button>
        </form>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Bookmark className="w-16 h-16 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No saved sessions</p>
            <p className="text-sm mt-1">Save recipes and chats to access them later</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => {
              const Icon = typeIcons[session.type] || Bookmark;
              const colorClass = typeColors[session.type] || 'bg-gray-100 text-gray-600';
              const isExpanded = expandedId === session._id;

              return (
                <div key={session._id} className="card overflow-hidden animate-fade-in">
                  <div
                    className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExpand(session._id)}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorClass}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm text-gray-800 truncate">{session.title}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(session.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className={`badge ${colorClass} text-xs`}>{session.type}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(session._id); }}
                      disabled={deleting === session._id}
                      className="p-2 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-all"
                    >
                      {deleting === session._id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-0 border-t border-gray-100 animate-slide-down">
                      <div className="pt-4">
                        {renderContent(session)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {Array.from({ length: pagination.pages }, (_, i) => (
              <button
                key={i}
                onClick={() => fetchSaves(i + 1)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                  pagination.page === i + 1
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
