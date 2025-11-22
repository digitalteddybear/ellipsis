"use client";

import { useState } from "react";
import AgentConsole from "@/components/AgentConsole";
import ContextFlowCanvas from "@/components/ContextFlowCanvas";
import ConfigPanel from "@/components/ConfigPanel";
import { Settings } from "lucide-react";

export default function Home() {
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-[#0c0c0e]">
      {/* Header */}
      <header className="flex justify-between items-center py-3 px-6 border-b border-[var(--border-dim)] bg-[#0c0c0e]/80 backdrop-blur-sm z-50">
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_10px_var(--accent-cyan)] animate-pulse"></div>
          <h1 className="text-xl font-bold tracking-wider text-white font-mono">
            ANTIGRAVITY <span className="text-[var(--accent-cyan)]">OS</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-4 text-xs font-mono text-[var(--text-secondary)] mr-4">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> ONLINE</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> V2.0.0</span>
          </div>
          <button
            onClick={() => setIsConfigOpen(true)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-[var(--accent-cyan)]"
            title="Open Configuration Workspace"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Workspace: 2-column layout (Chat + Canvas) */}
      <div className="flex-1 grid grid-cols-12 gap-0 min-h-0 bg-grid-pattern relative">
        {/* Left Panel: Chat Console (4 cols) */}
        <div className="col-span-4 border-r border-[var(--border-dim)] bg-[#0c0c0e]/50 flex flex-col relative">
          {/* Overlay gradient for depth */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#0c0c0e]/20 to-transparent"></div>
          <AgentConsole agentId={selectedAgentId} />
        </div>

        {/* Right Panel: Context Flow Canvas (8 cols - expanded) */}
        <div className="col-span-8 bg-[#0c0c0e]/30 relative flex flex-col">
          <ContextFlowCanvas />
        </div>
      </div>

      {/* Configuration Workspace (Full-screen overlay) */}
      <ConfigPanel
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        agentId={selectedAgentId}
        onSelectAgent={setSelectedAgentId}
      />
    </div>
  );
}
