"use client";

import { useState, useEffect } from "react";
import { Settings, ChevronDown } from "lucide-react";

type ModelConfig = {
    backend: "openai" | "ollama" | "vllm";
    model: string;
    temperature?: number;
    max_tokens?: number;
    system_prompt?: string;
    api_key?: string;
    base_url?: string;
};

type ModelSelectorProps = {
    config: ModelConfig;
    onChange: (config: ModelConfig) => void;
};

const BACKEND_OPTIONS = [
    { value: "openai", label: "OpenAI API", icon: "🤖" },
    { value: "ollama", label: "Ollama (Local)", icon: "🦙" },
    { value: "vllm", label: "vLLM", icon: "⚡" },
];

const OPENAI_MODELS = ["gpt-4", "gpt-4-turbo", "gpt-3.5-turbo"];
const OLLAMA_MODELS = ["llama2", "llama3", "mistral", "codellama", "phi"];

export default function ModelSelector({ config, onChange }: ModelSelectorProps) {
    const [localConfig, setLocalConfig] = useState<ModelConfig>(config);

    useEffect(() => {
        setLocalConfig(config);
    }, [config]);

    const handleChange = (key: keyof ModelConfig, value: any) => {
        const updated = { ...localConfig, [key]: value };
        setLocalConfig(updated);
        onChange(updated);
    };

    const handleBackendChange = (backend: "openai" | "ollama" | "vllm") => {
        // Reset model when backend changes
        const defaultModel = backend === "openai" ? "gpt-4" : backend === "ollama" ? "llama2" : "meta-llama/Llama-2-7b-hf";
        const updated = { ...localConfig, backend, model: defaultModel };
        setLocalConfig(updated);
        onChange(updated);
    };

    return (
        <div className="space-y-4">
            {/* Backend Selection */}
            <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                    Backend Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                    {BACKEND_OPTIONS.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => handleBackendChange(option.value as any)}
                            className={`p-3 rounded-lg border transition-all text-xs font-medium ${localConfig.backend === option.value
                                    ? "bg-neon-blue/20 border-neon-blue text-neon-blue"
                                    : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                                }`}
                        >
                            <div className="text-lg mb-1">{option.icon}</div>
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Model Selection */}
            <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                    Model
                </label>
                {localConfig.backend === "openai" || localConfig.backend === "ollama" ? (
                    <select
                        value={localConfig.model}
                        onChange={(e) => handleChange("model", e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                    >
                        {(localConfig.backend === "openai" ? OPENAI_MODELS : OLLAMA_MODELS).map((model) => (
                            <option key={model} value={model}>
                                {model}
                            </option>
                        ))}
                    </select>
                ) : (
                    <input
                        type="text"
                        value={localConfig.model}
                        onChange={(e) => handleChange("model", e.target.value)}
                        placeholder="e.g., meta-llama/Llama-2-7b-hf"
                        className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                    />
                )}
            </div>

            {/* Temperature */}
            <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                    Temperature: {localConfig.temperature ?? 0.7}
                </label>
                <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={localConfig.temperature ?? 0.7}
                    onChange={(e) => handleChange("temperature", parseFloat(e.target.value))}
                    className="w-full accent-neon-blue"
                />
                <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                    <span>Precise</span>
                    <span>Creative</span>
                </div>
            </div>

            {/* Max Tokens */}
            <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                    Max Tokens
                </label>
                <input
                    type="number"
                    value={localConfig.max_tokens ?? ""}
                    onChange={(e) => handleChange("max_tokens", e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="Default (model-specific)"
                    className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                />
            </div>

            {/* System Prompt */}
            <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                    System Prompt
                </label>
                <textarea
                    value={localConfig.system_prompt ?? ""}
                    onChange={(e) => handleChange("system_prompt", e.target.value)}
                    placeholder="You are a helpful AI assistant..."
                    rows={3}
                    className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors resize-none"
                />
            </div>

            {/* Backend-specific settings */}
            {localConfig.backend === "openai" && (
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                        API Key (Optional)
                    </label>
                    <input
                        type="password"
                        value={localConfig.api_key ?? ""}
                        onChange={(e) => handleChange("api_key", e.target.value)}
                        placeholder="Uses OPENAI_API_KEY env var if empty"
                        className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                    />
                </div>
            )}

            {(localConfig.backend === "ollama" || localConfig.backend === "vllm") && (
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                        Base URL
                    </label>
                    <input
                        type="text"
                        value={localConfig.base_url ?? ""}
                        onChange={(e) => handleChange("base_url", e.target.value)}
                        placeholder={localConfig.backend === "ollama" ? "http://localhost:11434" : "http://localhost:8000"}
                        className="w-full bg-black/50 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors"
                    />
                </div>
            )}
        </div>
    );
}
