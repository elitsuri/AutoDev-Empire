import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Rocket, 
  Brain, 
  Lightbulb, 
  Code2, 
  Cloud, 
  DollarSign, 
  TrendingUp,
  CheckCircle2,
  Loader2,
  Terminal
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type AgentStatus = 'idle' | 'running' | 'complete' | 'error';

interface AgentState {
  id: string;
  name: string;
  icon: React.ElementType;
  status: AgentStatus;
  logs: string[];
  data?: any;
}

const INITIAL_AGENTS: AgentState[] = [
  { id: 'Idea Analyzer', name: 'Idea Analyzer', icon: Brain, status: 'idle', logs: [] },
  { id: 'Product Generator', name: 'Product Generator', icon: Lightbulb, status: 'idle', logs: [] },
  { id: 'Code Generator', name: 'Code Generator', icon: Code2, status: 'idle', logs: [] },
  { id: 'Deployment', name: 'Deployment', icon: Cloud, status: 'idle', logs: [] },
  { id: 'Monetization', name: 'Monetization', icon: DollarSign, status: 'idle', logs: [] },
  { id: 'Growth', name: 'Growth', icon: TrendingUp, status: 'idle', logs: [] },
];

export default function App() {
  const [idea, setIdea] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [agents, setAgents] = useState<AgentState[]>(INITIAL_AGENTS);
  const [finalResult, setFinalResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const startGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setIsGenerating(true);
    setError(null);
    setFinalResult(null);
    setAgents(INITIAL_AGENTS.map(a => ({ ...a, status: 'idle', logs: [], data: undefined })));

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea }),
      });

      if (!response.ok) {
        throw new Error('Failed to start generation');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No reader available');

      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            const eventType = line.split('\n')[0].replace('event: ', '');
            const dataStr = line.split('\n')[1].replace('data: ', '');
            try {
              const data = JSON.parse(dataStr);
              handleEvent(eventType, data);
            } catch (e) {
              console.error('Failed to parse SSE data', dataStr);
            }
          }
        }
      }
    } catch (err: any) {
      setError(err.message);
      setIsGenerating(false);
    }
  };

  const handleEvent = (type: string, payload: any) => {
    if (type === 'step') {
      setAgents(prev => prev.map(a => 
        a.id === payload.agent ? { ...a, status: payload.status } : a
      ));
    } else if (type === 'log') {
      setAgents(prev => prev.map(a => {
        if (a.id === payload.agent) {
          return {
            ...a,
            logs: [...a.logs, payload.message],
            data: payload.data || a.data
          };
        }
        return a;
      }));
    } else if (type === 'result') {
      setFinalResult(payload);
      setIsGenerating(false);
    } else if (type === 'error') {
      setError(payload.message);
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agents]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 font-sans selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto px-6 py-12">
        
        {/* Header */}
        <header className="mb-16 text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl mb-4">
            <Rocket className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-br from-white to-neutral-500 bg-clip-text text-transparent">
            AutoDev Empire
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            The automated factory for profitable digital projects. Enter an idea, and our AI agents will analyze, build, deploy, and monetize it.
          </p>
        </header>

        {/* Input Section */}
        <form onSubmit={startGeneration} className="max-w-3xl mx-auto mb-16 relative">
          <div className="relative flex items-center">
            <input
              type="text"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g., An AI tool for writing code, or a car insurance comparison site..."
              disabled={isGenerating}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl py-4 pl-6 pr-32 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isGenerating || !idea.trim()}
              className="absolute right-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isGenerating ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Building</>
              ) : (
                <><Rocket className="w-4 h-4" /> Launch</>
              )}
            </button>
          </div>
          {error && (
            <p className="text-red-400 mt-4 text-sm text-center">{error}</p>
          )}
        </form>

        {/* Agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {agents.map((agent, idx) => (
            <AgentCard key={agent.id} agent={agent} index={idx} />
          ))}
        </div>

        {/* Final Result */}
        <AnimatePresence>
          {finalResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 mt-12"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-green-500/10 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Project Successfully Generated</h2>
                  <p className="text-neutral-400">Your empire is ready to launch.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <ResultSection title="Product Concept" data={finalResult.product} />
                  <ResultSection title="Market Analysis" data={finalResult.analysis} />
                </div>
                <div className="space-y-6">
                  <ResultSection title="Monetization Strategy" data={finalResult.monetization} />
                  <ResultSection title="Growth Strategy" data={finalResult.growth} />
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-neutral-800">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-neutral-400" /> Generated Code Files ({finalResult.code?.files?.length || 0})
                </h3>
                <div className="space-y-4">
                  {finalResult.code?.files?.map((file: any, i: number) => (
                    <div key={i} className="bg-neutral-950 rounded-xl p-4 border border-neutral-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-sm text-indigo-400">{file.path}</span>
                        <span className="text-xs text-neutral-500">{file.description}</span>
                      </div>
                      <pre className="text-xs text-neutral-300 overflow-x-auto p-4 bg-black/50 rounded-lg">
                        <code>{file.content}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

const AgentCard: React.FC<{ agent: AgentState; index: number }> = ({ agent, index }) => {
  const Icon = agent.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "relative overflow-hidden rounded-2xl border p-6 transition-all duration-500",
        agent.status === 'idle' ? "bg-neutral-900/50 border-neutral-800" :
        agent.status === 'running' ? "bg-neutral-900 border-indigo-500/50 shadow-[0_0_30px_-10px_rgba(99,102,241,0.3)]" :
        agent.status === 'complete' ? "bg-neutral-900 border-green-500/30" :
        "bg-neutral-900 border-red-500/30"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2.5 rounded-xl transition-colors",
            agent.status === 'idle' ? "bg-neutral-800 text-neutral-400" :
            agent.status === 'running' ? "bg-indigo-500/20 text-indigo-400" :
            "bg-green-500/20 text-green-400"
          )}>
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-lg">{agent.name}</h3>
        </div>
        {agent.status === 'running' && (
          <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
        )}
        {agent.status === 'complete' && (
          <CheckCircle2 className="w-5 h-5 text-green-400" />
        )}
      </div>

      <div className="space-y-2 min-h-[60px]">
        {agent.logs.length === 0 ? (
          <p className="text-sm text-neutral-600 italic">Waiting to start...</p>
        ) : (
          <div className="space-y-1.5">
            {agent.logs.slice(-2).map((log, i) => (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                key={i} 
                className="text-sm text-neutral-400 flex items-start gap-2"
              >
                <span className="text-indigo-500/50 mt-0.5">›</span>
                <span className="line-clamp-2">{log}</span>
              </motion.p>
            ))}
          </div>
        )}
      </div>

      {agent.status === 'running' && (
        <motion.div 
          className="absolute bottom-0 left-0 h-1 bg-indigo-500"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

function ResultSection({ title, data }: { title: string, data: any }) {
  if (!data) return null;
  
  return (
    <div className="bg-neutral-950 rounded-2xl p-6 border border-neutral-800">
      <h3 className="text-lg font-semibold mb-4 text-white">{title}</h3>
      <div className="space-y-3">
        {Object.entries(data).map(([key, value]) => {
          if (key === 'files') return null; // Handled separately
          
          return (
            <div key={key}>
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider block mb-1">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              {Array.isArray(value) ? (
                <ul className="list-disc list-inside text-sm text-neutral-300 space-y-1">
                  {value.map((item: string, i: number) => (
                    <li key={i}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-neutral-300">{String(value)}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
