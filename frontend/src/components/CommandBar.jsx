import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Command, ArrowRight, Loader2 } from 'lucide-react';
import api from '../api/client';

const CommandBar = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Handle ⌘K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open triggered from parent, but we can also trigger here if we lift state
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
      setQuery('');
      setResult(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const { data } = await api.post('/nlp/parse', { text: query });
      setResult(data);
      
      // Auto-execute navigation actions
      if (data.action === 'navigate' && data.params.page) {
        setTimeout(() => {
          navigate(`/${data.params.page}`);
          onClose();
        }, 1000);
      }
    } catch (err) {
      console.error('NLP Parse error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div 
        className="glass-card w-full max-w-2xl transform transition-all animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center px-6 py-4 border-b border-white/10">
            <Search className="w-6 h-6 text-slate-400 mr-4" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask TerraSuite to do something... (e.g. 'check in room 204')"
              className="flex-1 bg-transparent border-none outline-none text-xl text-white placeholder-slate-500 font-light"
              autoComplete="off"
            />
            {isLoading && <Loader2 className="w-5 h-5 text-terracotta animate-spin ml-4" />}
            <div className="hidden sm:flex items-center gap-1 text-xs font-mono text-slate-400 ml-4 bg-white/5 px-2 py-1 rounded">
              <span>esc</span>
            </div>
          </div>
        </form>

        {result ? (
          <div className="p-6">
            <div className="mb-4">
              <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">Result</span>
              <p className="text-lg mt-1 text-white">{result.display_message}</p>
            </div>
            
            <div className="flex gap-4 mt-6">
              <div className="bg-navy-900/50 rounded-lg p-3 border border-white/5 flex-1">
                <span className="text-xs text-slate-400 block mb-1">Detected Intent</span>
                <span className="font-mono text-sm text-green-400">{result.action}</span>
              </div>
              <div className="bg-navy-900/50 rounded-lg p-3 border border-white/5 flex-1">
                <span className="text-xs text-slate-400 block mb-1">Confidence</span>
                <span className="font-mono text-sm text-blue-400">{(result.confidence * 100).toFixed(0)}%</span>
              </div>
            </div>

            {Object.keys(result.params).length > 0 && (
              <div className="mt-4 bg-navy-900/50 rounded-lg p-4 border border-white/5">
                <span className="text-xs text-slate-400 block mb-2">Extracted Parameters</span>
                <pre className="text-sm font-mono text-slate-300 whitespace-pre-wrap">
                  {JSON.stringify(result.params, null, 2)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6">
            <p className="text-sm text-slate-400 mb-4 font-medium uppercase tracking-wider">Suggested Commands</p>
            <div className="space-y-2">
              {[
                "Find guest John Doe",
                "Check in room 204",
                "Block room 301 for maintenance",
                "Show revenue this week",
                "Go to predictor"
              ].map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => setQuery(suggestion)}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors flex items-center group"
                >
                  <Command className="w-4 h-4 mr-3 text-slate-500 group-hover:text-terracotta transition-colors" />
                  {suggestion}
                  <ArrowRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-terracotta" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandBar;
