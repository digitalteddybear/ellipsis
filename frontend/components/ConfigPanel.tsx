import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Cpu, Database, Brain, X, Save, Loader2, Code, Zap, Bug, Users } from 'lucide-react';
import { api, Agent } from '@/lib/api';
import { useFlowStore } from '@/store/useFlowStore';
import AgentManager from './AgentManager';

interface ConfigPanelProps {
  isOpen: boolean;
  onClose: () => void;
  agentId: number | null;
  onSelectAgent: (id: number | null) => void;
}

type TabType = 'agents' | 'model' | 'system' | 'memory' | 'routing' | 'token' | 'debug';

export default function ConfigPanel({ isOpen, onClose, agentId, onSelectAgent }: ConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('agents');
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Get state from Zustand store
  const llmConfig = useFlowStore((state) => state.llmConfig);
  const updateLLMConfig = useFlowStore((state) => state.updateLLMConfig);
  const nodes = useFlowStore((state) => state.nodes);
  const updateNodeData = useFlowStore((state) => state.updateNodeData);

  // Local form state (synced with store)
  const [model, setModel] = useState(llmConfig.model || 'gpt-4-turbo');
  const [temperature, setTemperature] = useState(llmConfig.temperature);
  const [maxTokens, setMaxTokens] = useState(llmConfig.maxTokens);
  const [systemPrompt, setSystemPrompt] = useState(llmConfig.systemPrompt || '');

  // Sync local state with store when it changes
  useEffect(() => {
    setModel(llmConfig.model);
    setTemperature(llmConfig.temperature);
    setMaxTokens(llmConfig.maxTokens);
    setSystemPrompt(llmConfig.systemPrompt || '');
  }, [llmConfig]);

  useEffect(() => {
    if (isOpen && agentId) {
      setLoading(true);
      api.getAgent(agentId)
        .then(data => {
          setAgent(data);
          // Initialize store with agent config
          if (data.model_config_json) {
            updateLLMConfig({
              model: data.model_config_json.model || 'gpt-4-turbo',
              temperature: data.model_config_json.temperature || 0.7,
              maxTokens: data.model_config_json.maxTokens || 1000,
              systemPrompt: data.model_config_json.systemPrompt || '',
            });
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, agentId, updateLLMConfig]);

  const handleApply = () => {
    // Update the store
    updateLLMConfig({
      model,
      temperature,
      maxTokens,
      systemPrompt,
    });

    // Sync to Canvas nodes
    syncToCanvas();
  };

  const syncToCanvas = () => {
    // Find LLM Router nodes and update their model
    const routerNodes = nodes.filter(n => n.type === 'llmRouter');
    routerNodes.forEach(node => {
      updateNodeData(node.id, { model });
    });

    // Find System Prompt nodes and update their content
    const systemNodes = nodes.filter(n => n.type === 'systemPrompt');
    systemNodes.forEach(node => {
      updateNodeData(node.id, { content: systemPrompt });
    });
  };

  const handleSave = async () => {
    if (!agentId) return;
    setSaving(true);
    try {
      await api.updateAgent(agentId, {
        model_config_json: {
          model,
          temperature,
          maxTokens,
          systemPrompt,
        }
      });
      handleApply(); // Also apply to canvas
      onClose();
    } catch (error) {
      console.error("Failed to save agent settings:", error);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
          />

          {/* Full-screen Workspace */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-8 bg-[#0c0c0e] border border-[var(--border-dim)] shadow-2xl z-50 flex flex-col rounded-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-[var(--border-dim)] bg-[#0c0c0e]/95 backdrop-blur">
              <div className="flex items-center gap-2 text-[var(--accent-cyan)]">
                <Settings size={20} />
                <h2 className="font-mono font-bold tracking-wider text-lg">CONFIGURATION WORKSPACE</h2>
              </div>
              <button
                onClick={onClose}
                className="text-[var(--text-secondary)] hover:text-white transition-colors p-2 hover:bg-white/10 rounded"
              >
                <X size={24} />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-7 border-b border-[var(--border-dim)] bg-[#0c0c0e]/50">
              <button
                onClick={() => setActiveTab('agents')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'agents'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Users size={14} /> Agents
              </button>
              <button
                onClick={() => setActiveTab('model')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'model'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Cpu size={14} /> Model
              </button>
              <button
                onClick={() => setActiveTab('system')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'system'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Brain size={14} /> System
              </button>
              <button
                onClick={() => setActiveTab('memory')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'memory'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Database size={14} /> Memory
              </button>
              <button
                onClick={() => setActiveTab('routing')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'routing'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Zap size={14} /> Routing
              </button>
              <button
                onClick={() => setActiveTab('token')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'token'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Code size={14} /> Token
              </button>
              <button
                onClick={() => setActiveTab('debug')}
                className={`py-3 text-xs font-mono font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2 ${activeTab === 'debug'
                  ? 'text-white border-b-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5'
                  : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/5'
                  }`}
              >
                <Bug size={14} /> Debug
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && activeTab !== 'agents' ? (
                <div className="flex justify-center items-center h-full text-[var(--accent-cyan)]">
                  <Loader2 className="animate-spin" size={48} />
                </div>
              ) : (
                <>
                  {activeTab === 'agents' && (
                    <div className="h-full">
                      <AgentManager
                        selectedAgentId={agentId}
                        onSelectAgent={onSelectAgent}
                      />
                    </div>
                  )}

                  {activeTab === 'model' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">PRIMARY MODEL</label>
                        <select
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          className="w-full bg-gray-900 border border-gray-700 rounded p-3 text-sm text-white focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                        >
                          <option value="gpt-4-turbo">GPT-4 Turbo</option>
                          <option value="claude-3-opus">Claude 3 Opus</option>
                          <option value="llama-3-70b">Llama 3 70B</option>
                          <option value="ollama">Ollama (Local)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">TEMPERATURE ({temperature.toFixed(1)})</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={temperature}
                          onChange={(e) => setTemperature(parseFloat(e.target.value))}
                          className="w-full accent-[var(--accent-cyan)] h-2"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Precise</span>
                          <span>Creative</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'system' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">GLOBAL SYSTEM PROMPT</label>
                        <textarea
                          value={systemPrompt}
                          onChange={(e) => setSystemPrompt(e.target.value)}
                          className="w-full bg-gray-900 border border-gray-700 rounded p-3 text-sm text-white focus:border-[var(--accent-cyan)] focus:outline-none transition-colors h-64 resize-none font-mono"
                          placeholder="Enter system prompt..."
                        />
                        <p className="text-xs text-gray-500 mt-2">This will sync to System Prompt nodes on the canvas.</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'memory' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">CONTEXT WINDOW</label>
                        <input
                          type="number"
                          value={maxTokens}
                          onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                          className="w-full bg-gray-900 border border-gray-700 rounded p-3 text-sm text-white focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-900 rounded border border-gray-700">
                        <span className="text-sm text-white font-mono">Vector Store</span>
                        <div className="h-6 w-12 bg-gray-700 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 h-4 w-4 bg-white rounded-full"></div>
                        </div>
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Enable semantic search across past conversations.
                      </p>
                    </div>
                  )}

                  {activeTab === 'routing' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">FALLBACK MODEL</label>
                        <select
                          className="w-full bg-gray-900 border border-gray-700 rounded p-3 text-sm text-white focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                        >
                          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                          <option value="claude-3-haiku">Claude 3 Haiku</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">COST THRESHOLD ($/1K tokens)</label>
                        <input
                          type="number"
                          step="0.001"
                          className="w-full bg-gray-900 border border-gray-700 rounded p-3 text-sm text-white focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                          placeholder="0.01"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'token' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">MAX TOKENS</label>
                        <input
                          type="number"
                          value={maxTokens}
                          onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                          className="w-full bg-gray-900 border border-gray-700 rounded p-3 text-sm text-white focus:border-[var(--accent-cyan)] focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="bg-gray-900 border border-gray-700 rounded p-4">
                        <div className="text-xs font-mono text-gray-400 mb-1">ESTIMATED COST</div>
                        <div className="text-2xl font-bold text-white">$0.02 / request</div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'debug' && (
                    <div className="max-w-4xl mx-auto space-y-6">
                      <div>
                        <label className="block text-sm font-mono text-[var(--text-secondary)] mb-2">CURRENT FLOW STATE</label>
                        <pre className="bg-gray-900 border border-gray-700 rounded p-4 text-xs text-white overflow-auto max-h-96 font-mono">
                          {JSON.stringify({ llmConfig, nodeCount: nodes.length, nodes: nodes.map(n => ({ id: n.id, type: n.type })) }, null, 2)}
                        </pre>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-900 rounded border border-gray-700">
                        <span className="text-sm text-white font-mono">Verbose Logging</span>
                        <div className="h-6 w-12 bg-gray-700 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 h-4 w-4 bg-white rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer - Only show for config tabs, not agents */}
            {activeTab !== 'agents' && (
              <div className="p-4 border-t border-[var(--border-dim)] bg-[#0c0c0e]/95 backdrop-blur flex gap-3">
                <button
                  onClick={handleApply}
                  className="flex-1 bg-gray-700 text-white font-bold py-3 rounded hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Zap size={18} />
                  APPLY TO CANVAS
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || loading || !agentId}
                  className="flex-1 bg-[var(--accent-cyan)] text-black font-bold py-3 rounded hover:bg-[var(--accent-cyan-dim)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                  {saving ? "SAVING..." : "SAVE & APPLY"}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
