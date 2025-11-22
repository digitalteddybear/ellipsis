import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Node, Edge } from '@xyflow/react';

interface LLMConfig {
    model: string;
    temperature: number;
    maxTokens: number;
    systemPrompt?: string;
    tools?: string[];
}

interface FlowState {
    nodes: Node[];
    edges: Edge[];
    agentId: string | null;
    llmConfig: LLMConfig;

    setNodes: (nodes: Node[]) => void;
    setEdges: (edges: Edge[]) => void;
    setAgentId: (id: string | null) => void;
    updateNodeData: (id: string, data: any) => void;
    updateLLMConfig: (config: Partial<LLMConfig>) => void;
    syncFromHUD: () => void;
}

export const useFlowStore = create<FlowState>()(
    persist(
        (set, get) => ({
            // Initialize with a default system prompt node
            nodes: [
                {
                    id: 'system-1',
                    type: 'systemPrompt',
                    position: { x: 250, y: 100 },
                    data: { content: 'You are a helpful AI assistant.' },
                },
            ],
            edges: [],
            agentId: null,
            llmConfig: {
                model: 'gpt-4-turbo',
                temperature: 0.7,
                maxTokens: 1000,
            },

            setNodes: (nodes) => set({ nodes }),
            setEdges: (edges) => set({ edges }),
            setAgentId: (agentId) => set({ agentId }),

            updateNodeData: (id, data) =>
                set((state) => ({
                    nodes: state.nodes.map((node) =>
                        node.id === id ? { ...node, data: { ...node.data, ...data } } : node
                    ),
                })),

            updateLLMConfig: (config) =>
                set((state) => ({
                    llmConfig: { ...state.llmConfig, ...config },
                })),

            syncFromHUD: () => {
                const state = get();
                const { llmConfig, nodes } = state;

                // Update all LLM Router nodes with the current model
                const updatedNodes = nodes.map((node) => {
                    if (node.type === 'llmRouter') {
                        return {
                            ...node,
                            data: { ...node.data, model: llmConfig.model },
                        };
                    }
                    // Update all System Prompt nodes with the current system prompt
                    if (node.type === 'systemPrompt' && llmConfig.systemPrompt) {
                        return {
                            ...node,
                            data: { ...node.data, content: llmConfig.systemPrompt },
                        };
                    }
                    return node;
                });

                set({ nodes: updatedNodes });
            },
        }),
        {
            name: 'context-flow-storage',
        }
    )
);
