"use client";

import React, { useCallback, useState } from 'react';
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    applyNodeChanges,
    applyEdgeChanges,
    addEdge,
    Connection,
    Edge,
    Node,
    BackgroundVariant,
    ReactFlowProvider,
    NodeTypes,
    NodeChange,
    EdgeChange,
} from '@xyflow/react';
import {
    SystemPromptNode,
    MemoryLayerNode,
    LLMRouterNode,
    ToolNode,
    ConditionNode,
    OutputNode,
    ContextLayerNode,
    ModelRouterNode
} from './flow/CustomNodes';
import NodeLibrary from './flow/NodeLibrary';
import { api } from '@/lib/api';
import { useFlowStore } from '@/store/useFlowStore';

const nodeTypes: NodeTypes = {
    systemPrompt: SystemPromptNode,
    memoryLayer: MemoryLayerNode,
    llmRouter: LLMRouterNode,
    tool: ToolNode,
    condition: ConditionNode,
    output: OutputNode,
    // Legacy support
    contextLayer: ContextLayerNode,
    modelRouter: ModelRouterNode,
};

function ContextFlowCanvasContent() {
    // Use Zustand store
    const nodes = useFlowStore((state) => state.nodes);
    const edges = useFlowStore((state) => state.edges);
    const setNodes = useFlowStore((state) => state.setNodes);
    const setEdges = useFlowStore((state) => state.setEdges);

    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
    const [currentFlowId, setCurrentFlowId] = useState<number | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const onNodesChange = useCallback(
        (changes: NodeChange[]) => {
            setNodes(applyNodeChanges(changes, nodes));
        },
        [nodes, setNodes]
    );

    const onEdgesChange = useCallback(
        (changes: EdgeChange[]) => {
            setEdges(applyEdgeChanges(changes, edges));
        },
        [edges, setEdges]
    );

    const onConnect = useCallback(
        (params: Connection) => setEdges(addEdge(params, edges)),
        [edges, setEdges],
    );

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow');
            const dataStr = event.dataTransfer.getData('application/reactflow-data');

            if (!type || !reactFlowInstance) return;

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            let nodeData = {};
            try {
                nodeData = dataStr ? JSON.parse(dataStr) : {};
            } catch (e) {
                console.error('Failed to parse node data:', e);
            }

            const newNode: Node = {
                id: `${type}-${Date.now()}`,
                type,
                position,
                data: nodeData,
            };

            setNodes([...nodes, newNode]);
        },
        [reactFlowInstance, nodes, setNodes]
    );

    const handleSaveFlow = async () => {
        if (!reactFlowInstance) return;
        setIsSaving(true);

        const flowData = {
            nodes,
            edges,
            viewport: reactFlowInstance.getViewport(),
        };

        try {
            if (currentFlowId) {
                await api.updateContextFlow(currentFlowId, {
                    flow_json: flowData,
                });
                console.log("Flow updated");
            } else {
                const newFlow = await api.createContextFlow({
                    name: "My Flow " + new Date().toLocaleTimeString(),
                    description: "Auto-saved flow",
                    flow_json: flowData,
                });
                setCurrentFlowId(newFlow.id);
                console.log("Flow created");
            }
        } catch (error) {
            console.error("Failed to save flow:", error);
        } finally {
            setIsSaving(false);
        }
    };

    React.useEffect(() => {
        const loadLatestFlow = async () => {
            try {
                const flows = await api.getContextFlows();
                if (flows.length > 0) {
                    // Get the most recently updated flow
                    const latest = flows.sort((a: any, b: any) =>
                        new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime()
                    )[0];

                    setCurrentFlowId(latest.id);
                    if (latest.flow_json) {
                        const { nodes: loadedNodes, edges: loadedEdges, viewport } = latest.flow_json;
                        setNodes(loadedNodes || []);
                        setEdges(loadedEdges || []);
                        if (viewport && reactFlowInstance) {
                            reactFlowInstance.setViewport(viewport);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to load flows:", error);
            }
        };

        if (reactFlowInstance) {
            loadLatestFlow();
        }
    }, [reactFlowInstance, setNodes, setEdges]);

    return (
        <div className="w-full h-full relative">
            <NodeLibrary />

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                nodeTypes={nodeTypes}
                fitView
                className="bg-[#0c0c0e]"
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={16}
                    size={1}
                    color="rgba(0, 255, 255, 0.1)"
                />
                <Controls className="bg-gray-800 border border-gray-700" />
                <MiniMap
                    className="bg-gray-900 border border-gray-700"
                    nodeColor={(node) => {
                        switch (node.type) {
                            case 'systemPrompt': return '#22c55e';
                            case 'memoryLayer': return '#a855f7';
                            case 'llmRouter': return '#06b6d4';
                            case 'tool': return '#f97316';
                            case 'condition': return '#eab308';
                            case 'output': return '#3b82f6';
                            default: return '#6b7280';
                        }
                    }}
                />
            </ReactFlow>

            {/* Save Button */}
            <button
                onClick={handleSaveFlow}
                disabled={isSaving}
                className="absolute top-4 right-4 z-10 bg-[var(--accent-cyan)] text-black font-bold py-2 px-4 rounded hover:bg-[var(--accent-cyan-dim)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSaving ? "SAVING..." : "SAVE FLOW"}
            </button>
        </div>
    );
}

export default function ContextFlowCanvas() {
    return (
        <ReactFlowProvider>
            <ContextFlowCanvasContent />
        </ReactFlowProvider>
    );
}
