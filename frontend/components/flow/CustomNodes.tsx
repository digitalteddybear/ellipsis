import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { useFlowStore } from '@/store/useFlowStore';

// SystemPromptNode - Text area for system prompt
export const SystemPromptNode = memo(({ id, data }: NodeProps) => {
    const updateNodeData = useFlowStore((state) => state.updateNodeData);
    const content = (data?.content as string) || '';

    return (
        <div className="bg-[#0c0c0e] border-2 border-green-500/50 rounded-lg p-3 min-w-[250px] shadow-lg">
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-green-500" />
            <div className="text-xs font-mono text-green-400 mb-2 font-bold">SYSTEM PROMPT</div>
            <textarea
                value={content}
                onChange={(e) => updateNodeData(id, { content: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-green-500 focus:outline-none h-20 resize-none"
                placeholder="Enter system prompt..."
            />
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-500" />
        </div>
    );
});
SystemPromptNode.displayName = 'SystemPromptNode';

// MemoryLayerNode - Toggle for vector store/short-term memory
export const MemoryLayerNode = memo(({ id, data }: NodeProps) => {
    const updateNodeData = useFlowStore((state) => state.updateNodeData);
    const vectorStore = (data?.vectorStore as boolean) || false;
    const shortTerm = (data?.shortTerm as boolean) || false;

    return (
        <div className="bg-[#0c0c0e] border-2 border-purple-500/50 rounded-lg p-3 min-w-[200px] shadow-lg">
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-purple-500" />
            <div className="text-xs font-mono text-purple-400 mb-2 font-bold">MEMORY LAYER</div>
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-white">
                    <input
                        type="checkbox"
                        checked={vectorStore}
                        onChange={(e) => updateNodeData(id, { vectorStore: e.target.checked })}
                        className="accent-purple-500"
                    />
                    Vector Store
                </label>
                <label className="flex items-center gap-2 text-xs text-white">
                    <input
                        type="checkbox"
                        checked={shortTerm}
                        onChange={(e) => updateNodeData(id, { shortTerm: e.target.checked })}
                        className="accent-purple-500"
                    />
                    Short-term Memory
                </label>
            </div>
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-purple-500" />
        </div>
    );
});
MemoryLayerNode.displayName = 'MemoryLayerNode';

// LLMRouterNode - Dropdown for model selection
export const LLMRouterNode = memo(({ id, data }: NodeProps) => {
    const updateNodeData = useFlowStore((state) => state.updateNodeData);
    const model = (data?.model as string) || 'gpt-4-turbo';

    return (
        <div className="bg-[#0c0c0e] border-2 border-cyan-500/50 rounded-lg p-3 min-w-[200px] shadow-lg">
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-cyan-500" />
            <div className="text-xs font-mono text-cyan-400 mb-2 font-bold">LLM ROUTER</div>
            <select
                value={model}
                onChange={(e) => updateNodeData(id, { model: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            >
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                <option value="claude-3-opus">Claude 3 Opus</option>
                <option value="llama-3-70b">Llama 3 70B</option>
                <option value="ollama">Ollama (Local)</option>
            </select>
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-cyan-500" />
        </div>
    );
});
LLMRouterNode.displayName = 'LLMRouterNode';

// ToolNode - List of enabled tools
export const ToolNode = memo(({ id, data }: NodeProps) => {
    const updateNodeData = useFlowStore((state) => state.updateNodeData);
    const webSearch = (data?.webSearch as boolean) || false;
    const codeExecution = (data?.codeExecution as boolean) || false;

    return (
        <div className="bg-[#0c0c0e] border-2 border-orange-500/50 rounded-lg p-3 min-w-[200px] shadow-lg">
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-orange-500" />
            <div className="text-xs font-mono text-orange-400 mb-2 font-bold">TOOLS</div>
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-white">
                    <input
                        type="checkbox"
                        checked={webSearch}
                        onChange={(e) => updateNodeData(id, { webSearch: e.target.checked })}
                        className="accent-orange-500"
                    />
                    Web Search
                </label>
                <label className="flex items-center gap-2 text-xs text-white">
                    <input
                        type="checkbox"
                        checked={codeExecution}
                        onChange={(e) => updateNodeData(id, { codeExecution: e.target.checked })}
                        className="accent-orange-500"
                    />
                    Code Execution
                </label>
            </div>
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-orange-500" />
        </div>
    );
});
ToolNode.displayName = 'ToolNode';

// ConditionNode - Logic builder (If/Else)
export const ConditionNode = memo(({ id, data }: NodeProps) => {
    const updateNodeData = useFlowStore((state) => state.updateNodeData);
    const condition = (data?.condition as string) || '';

    return (
        <div className="bg-[#0c0c0e] border-2 border-yellow-500/50 rounded-lg p-3 min-w-[200px] shadow-lg">
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-yellow-500" />
            <div className="text-xs font-mono text-yellow-400 mb-2 font-bold">CONDITION</div>
            <input
                type="text"
                value={condition}
                onChange={(e) => updateNodeData(id, { condition: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-yellow-500 focus:outline-none"
                placeholder="if condition..."
            />
            <div className="flex gap-2 mt-2">
                <Handle type="source" position={Position.Bottom} id="true" className="w-3 h-3 bg-green-500" style={{ left: '30%' }} />
                <Handle type="source" position={Position.Bottom} id="false" className="w-3 h-3 bg-red-500" style={{ left: '70%' }} />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>TRUE</span>
                <span>FALSE</span>
            </div>
        </div>
    );
});
ConditionNode.displayName = 'ConditionNode';

// OutputNode - Final response formatting
export const OutputNode = memo(({ id, data }: NodeProps) => {
    const updateNodeData = useFlowStore((state) => state.updateNodeData);
    const format = (data?.format as string) || 'text';

    return (
        <div className="bg-[#0c0c0e] border-2 border-blue-500/50 rounded-lg p-3 min-w-[200px] shadow-lg">
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-blue-500" />
            <div className="text-xs font-mono text-blue-400 mb-2 font-bold">OUTPUT</div>
            <select
                value={format}
                onChange={(e) => updateNodeData(id, { format: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
                <option value="text">Plain Text</option>
                <option value="markdown">Markdown</option>
                <option value="json">JSON</option>
            </select>
        </div>
    );
});
OutputNode.displayName = 'OutputNode';

// Legacy nodes (keeping for backward compatibility)
export const ContextLayerNode = SystemPromptNode;
export const ModelRouterNode = LLMRouterNode;
