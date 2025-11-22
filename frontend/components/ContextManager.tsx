"use client";

import { useState, useEffect } from "react";
import { Layers, Database, Code, FileText, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";

type ContextLayer = {
    id: number;
    layer_type: string;
    content: string;
    meta_data: Record<string, any>;
};

const LayerIcon = ({ type }: { type: string }) => {
    switch (type) {
        case "system": return <Database className="w-4 h-4 text-neon-purple" />;
        case "user": return <FileText className="w-4 h-4 text-neon-blue" />;
        case "assistant": return <Code className="w-4 h-4 text-green-400" />;
        default: return <Layers className="w-4 h-4 text-gray-400" />;
    }
};

export default function ContextManager() {
    const [layers, setLayers] = useState<ContextLayer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLayers = async () => {
            try {
                const data = await api.getContextLayers();
                setLayers(data);
            } catch (err) {
                setError("Failed to load context layers");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchLayers();
    }, []);

    return (
        <div className="glass-panel h-full flex flex-col neon-border">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
                <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-neon-purple" />
                    <h2 className="font-bold text-sm tracking-wider">CONTEXT LAYERS</h2>
                </div>
                <span className="text-xs bg-neon-purple/20 text-neon-purple px-2 py-1 rounded border border-neon-purple/30">
                    {layers.length} ACTIVE
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading && (
                    <div className="text-center text-gray-500 animate-pulse mt-10">Loading context...</div>
                )}

                {error && (
                    <div className="text-red-400 text-sm flex items-center gap-2 justify-center mt-10">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                {layers.map((layer) => (
                    <div key={layer.id} className="group relative bg-black/40 border border-white/5 rounded-md p-3 hover:border-neon-purple/50 transition-all hover:shadow-[0_0_15px_rgba(188,19,254,0.1)]">
                        <div className="flex items-center gap-2 mb-2">
                            <LayerIcon type={layer.layer_type} />
                            <span className="text-xs font-mono text-gray-400 uppercase">{layer.layer_type}</span>
                        </div>
                        <div className="text-sm text-gray-300 font-mono line-clamp-3 group-hover:line-clamp-none transition-all">
                            {layer.content}
                        </div>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_5px_#bc13fe]"></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
