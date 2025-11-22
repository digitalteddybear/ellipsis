"use client";

import { useState, useEffect } from "react";
import { Bot, Plus, Edit2, Trash2, X, Check, Loader2 } from "lucide-react";
import { api, Agent, AgentCreate } from "@/lib/api";
import ModelSelector from "./ModelSelector";

type AgentManagerProps = {
    selectedAgentId: number | null;
    onSelectAgent: (agentId: number) => void;
};

export default function AgentManager({ selectedAgentId, onSelectAgent }: AgentManagerProps) {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingAgent, setEditingAgent] = useState<number | null>(null);
    const [formData, setFormData] = useState<AgentCreate>({
        name: "",
        description: "",
        model_config_json: {
            backend: "openai",
            model: "gpt-4",
            temperature: 0.7,
            system_prompt: "You are a helpful AI assistant.",
        },
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadAgents();
    }, []);

    const loadAgents = async () => {
        try {
            setLoading(true);
            const data = await api.getAgents();
            setAgents(data);
            // Auto-select first agent if none selected
            if (data.length > 0 && !selectedAgentId) {
                onSelectAgent(data[0].id);
            }
        } catch (error) {
            console.error("Failed to load agents:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!formData.name.trim()) {
            alert("Agent name is required");
            return;
        }

        try {
            setSubmitting(true);
            const newAgent = await api.createAgent(formData);
            setAgents([...agents, newAgent]);
            setShowCreateForm(false);
            resetForm();
        } catch (error) {
            console.error("Failed to create agent:", error);
            alert("Failed to create agent");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async () => {
        if (!editingAgent || !formData.name.trim()) return;

        try {
            setSubmitting(true);
            const updated = await api.updateAgent(editingAgent, formData);
            setAgents(agents.map((a) => (a.id === editingAgent ? updated : a)));
            setEditingAgent(null);
            resetForm();
        } catch (error) {
            console.error("Failed to update agent:", error);
            alert("Failed to update agent");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (agentId: number) => {
        if (!confirm("Are you sure you want to delete this agent?")) return;

        try {
            await api.deleteAgent(agentId);
            setAgents(agents.filter((a) => a.id !== agentId));
            if (selectedAgentId === agentId) {
                onSelectAgent(agents.find((a) => a.id !== agentId)?.id ?? 1);
            }
        } catch (error: any) {
            console.error("Failed to delete agent:", error);
            alert(error.message || "Failed to delete agent");
        }
    };

    const startEdit = (agent: Agent) => {
        setEditingAgent(agent.id);
        setFormData({
            name: agent.name,
            description: agent.description,
            model_config_json: agent.model_config_json,
        });
        setShowCreateForm(true);
    };

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            model_config_json: {
                backend: "openai",
                model: "gpt-4",
                temperature: 0.7,
                system_prompt: "You are a helpful AI assistant.",
            },
        });
        setEditingAgent(null);
    };

    const cancelForm = () => {
        setShowCreateForm(false);
        resetForm();
    };

    return (
        <div className="glass-panel h-full flex flex-col neon-border overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-black/20 flex justify-between items-center">
                <h3 className="font-bold text-sm">AGENT MANAGER</h3>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border border-neon-blue/50 px-3 py-1.5 rounded-md transition-colors text-xs flex items-center gap-2"
                >
                    <Plus className="w-3 h-3" />
                    New Agent
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading ? (
                    <div className="text-center text-gray-500 mt-10 text-sm flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading agents...
                    </div>
                ) : agents.length === 0 ? (
                    <div className="text-center text-gray-500 mt-10 text-sm">
                        No agents yet. Create one to get started.
                    </div>
                ) : (
                    agents.map((agent) => (
                        <div
                            key={agent.id}
                            className={`p-3 rounded-lg border transition-all cursor-pointer ${selectedAgentId === agent.id
                                ? "bg-neon-blue/10 border-neon-blue/50"
                                : "bg-white/5 border-white/10 hover:bg-white/10"
                                }`}
                            onClick={() => onSelectAgent(agent.id)}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3 flex-1">
                                    <div className="w-8 h-8 rounded-full bg-neon-blue/20 flex items-center justify-center border border-neon-blue/50 flex-shrink-0 mt-0.5">
                                        <Bot className="w-4 h-4 text-neon-blue" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-sm text-white">{agent.name}</h4>
                                        {agent.description && (
                                            <p className="text-xs text-gray-400 mt-0.5">{agent.description}</p>
                                        )}
                                        <div className="mt-2 flex items-center gap-2 text-[10px]">
                                            <span className="px-2 py-0.5 rounded-full bg-white/10 text-gray-300 uppercase font-mono">
                                                {agent.model_config_json.backend}
                                            </span>
                                            <span className="text-gray-500">{agent.model_config_json.model}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-1 ml-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            startEdit(agent);
                                        }}
                                        className="p-1.5 hover:bg-white/10 rounded transition-colors"
                                    >
                                        <Edit2 className="w-3 h-3 text-gray-400" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(agent.id);
                                        }}
                                        className="p-1.5 hover:bg-red-500/20 rounded transition-colors"
                                    >
                                        <Trash2 className="w-3 h-3 text-red-400" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Create/Edit Form Modal */}
            {showCreateForm && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass-panel neon-border max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-4 border-b border-white/10 bg-black/20 flex justify-between items-center sticky top-0">
                            <h3 className="font-bold text-sm">
                                {editingAgent ? "EDIT AGENT" : "CREATE NEW AGENT"}
                            </h3>
                            <button onClick={cancelForm} className="p-1 hover:bg-white/10 rounded transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                                    Agent Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., GPT-4 Assistant"
                                    className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Optional description"
                                    className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                                />
                            </div>

                            <div className="border-t border-white/10 pt-4">
                                <h4 className="text-xs font-medium text-gray-400 mb-3 uppercase tracking-wider">
                                    Model Configuration
                                </h4>
                                <ModelSelector
                                    config={formData.model_config_json}
                                    onChange={(config) => setFormData({ ...formData, model_config_json: config })}
                                />
                            </div>

                            <div className="flex gap-2 pt-4">
                                <button
                                    onClick={editingAgent ? handleUpdate : handleCreate}
                                    disabled={submitting}
                                    className="flex-1 bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border border-neon-blue/50 px-4 py-2 rounded-md transition-colors text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            {editingAgent ? "Updating..." : "Creating..."}
                                        </>
                                    ) : (
                                        <>
                                            <Check className="w-4 h-4" />
                                            {editingAgent ? "Update Agent" : "Create Agent"}
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={cancelForm}
                                    disabled={submitting}
                                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors text-sm disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
