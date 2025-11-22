"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { api, Agent } from "@/lib/api";

type Message = {
    id: number;
    role: "user" | "assistant";
    content: string;
};

type AgentConsoleProps = {
    agentId: number | null;
};

export default function AgentConsole({ agentId }: AgentConsoleProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [sessionId, setSessionId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [agent, setAgent] = useState<Agent | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!agentId) {
            setAgent(null);
            setMessages([]);
            return;
        }

        const initSession = async () => {
            try {
                // Fetch agent details
                const agentData = await api.getAgent(agentId);
                setAgent(agentData);

                // Create session with this agent
                const session = await api.createSession(agentId);
                setSessionId(session.id);
                setMessages([]);
            } catch (error) {
                console.error("Failed to init session:", error);
            }
        };
        initSession();
    }, [agentId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !sessionId) return;

        const userMsg = input;
        setInput("");

        // Optimistic update
        const tempId = Date.now();
        setMessages(prev => [...prev, { id: tempId, role: "user", content: userMsg }]);
        setLoading(true);

        try {
            await api.sendMessage(sessionId, userMsg);
            // Refresh messages to get the assistant response
            const updatedSession = await api.getMessages(sessionId);
            setMessages(updatedSession.messages);
        } catch (error) {
            console.error("Failed to send message:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleNewSession = async () => {
        if (!agentId) return;
        try {
            const session = await api.createSession(agentId);
            setSessionId(session.id);
            setMessages([]);
        } catch (error) {
            console.error("Failed to create new session:", error);
        }
    };

    return (
        <div className="glass-panel h-full flex flex-col neon-border overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-black/20 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-neon-blue/20 flex items-center justify-center border border-neon-blue/50">
                        <Bot className="w-5 h-5 text-neon-blue" />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">{agent?.name ?? "Loading..."}</h3>
                        <div className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${loading ? "bg-yellow-400 animate-pulse" : "bg-green-500"}`}></div>
                            <span className="text-[10px] text-gray-400 uppercase">
                                {loading ? "Processing" : agent ? `${agent.model_config_json.backend} • ${agent.model_config_json.model}` : "Idle"}
                            </span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={handleNewSession}
                    className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full transition-colors flex items-center gap-2"
                >
                    <Sparkles className="w-3 h-3 text-yellow-400" />
                    New Session
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-10 text-sm">
                        No messages yet. Start the conversation.
                    </div>
                )}
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        {msg.role === "assistant" && (
                            <div className="w-8 h-8 rounded-full bg-neon-blue/10 flex items-center justify-center flex-shrink-0 mt-1">
                                <Bot className="w-4 h-4 text-neon-blue" />
                            </div>
                        )}
                        <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === "user"
                            ? "bg-neon-blue/10 border border-neon-blue/20 text-white"
                            : "bg-white/5 border border-white/10 text-gray-300"
                            }`}>
                            {msg.content}
                        </div>
                        {msg.role === "user" && (
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                                <User className="w-4 h-4 text-white" />
                            </div>
                        )}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-black/20 border-t border-white/10">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Enter command or message..."
                        disabled={loading || !sessionId}
                        className="flex-1 bg-black/50 border border-white/10 rounded-md px-4 py-2 text-sm focus:outline-none focus:border-neon-blue/50 transition-colors disabled:opacity-50"
                    />
                    <button
                        onClick={handleSend}
                        disabled={loading || !sessionId}
                        className="bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border border-neon-blue/50 px-4 rounded-md transition-colors disabled:opacity-50"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
