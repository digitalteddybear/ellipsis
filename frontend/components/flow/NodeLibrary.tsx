import React from 'react';

const nodeTypes = [
    { type: 'systemPrompt', label: 'System Prompt', icon: '📝', color: 'green', data: { content: 'You are a helpful AI assistant.' } },
    { type: 'memoryLayer', label: 'Memory Layer', icon: '🧠', color: 'purple', data: { vectorStore: false, shortTerm: true } },
    { type: 'llmRouter', label: 'LLM Router', icon: '🔀', color: 'cyan', data: { model: 'gpt-4-turbo' } },
    { type: 'tool', label: 'Tools', icon: '🔧', color: 'orange', data: { webSearch: false, codeExecution: false } },
    { type: 'condition', label: 'Condition', icon: '❓', color: 'yellow', data: { condition: '' } },
    { type: 'output', label: 'Output', icon: '📤', color: 'blue', data: { format: 'text' } },
];

export default function NodeLibrary() {
    const onDragStart = (event: React.DragEvent, nodeType: string, data: any) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.setData('application/reactflow-data', JSON.stringify(data));
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div className="absolute top-4 left-4 z-10 bg-[#0c0c0e] border border-[var(--border-dim)] rounded-lg p-3 w-48 shadow-lg">
            <h3 className="text-xs font-mono text-[var(--text-secondary)] mb-3 uppercase tracking-wider">Node Library</h3>

            <div className="space-y-2">
                {nodeTypes.map((node) => (
                    <div
                        key={node.type}
                        className="bg-gray-800/50 border border-gray-700 p-2 rounded cursor-grab hover:border-gray-500 transition-colors"
                        draggable
                        onDragStart={(e) => onDragStart(e, node.type, node.data)}
                    >
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                            <span>{node.icon}</span>
                            {node.label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
