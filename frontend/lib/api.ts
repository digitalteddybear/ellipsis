// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "dev-secret-key";

// Centralized request helper
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
        ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

// Type Definitions
export interface ContextLayer {
    id: number;
    name: string;
    content: string;
    layer_order: number;
    layer_type: string;
    layer_metadata?: any;
}

export interface Agent {
    id: number;
    name: string;
    description?: string;
    model_config_json: any;
    created_at: string;
}

export interface AgentCreate {
    name: string;
    description?: string;
    model_config_json?: any;
}

export interface Session {
    id: number;
    agent_id: number;
    created_at: string;
    messages: Message[];
}

export interface Message {
    id: number;
    role: "user" | "assistant";
    content: string;
    created_at: string;
}

export interface ContextFlow {
    id: number;
    name: string;
    description?: string;
    flow_json: any;
    created_at: string;
    updated_at?: string;
}

// API Client
export const api = {
    // Context Layers
    getContextLayers: (): Promise<ContextLayer[]> =>
        apiRequest("/context-layers/"),

    createContextLayer: (layer: Omit<ContextLayer, "id">): Promise<ContextLayer> =>
        apiRequest("/context-layers/", {
            method: "POST",
            body: JSON.stringify(layer),
        }),

    // Context Flows
    getContextFlows: (): Promise<ContextFlow[]> =>
        apiRequest("/context-flows/"),

    getContextFlow: (id: number): Promise<ContextFlow> =>
        apiRequest(`/context-flows/${id}`),

    createContextFlow: (
        flow: Omit<ContextFlow, "id" | "created_at" | "updated_at">
    ): Promise<ContextFlow> =>
        apiRequest("/context-flows/", {
            method: "POST",
            body: JSON.stringify(flow),
        }),

    updateContextFlow: (id: number, flow: Partial<ContextFlow>): Promise<ContextFlow> =>
        apiRequest(`/context-flows/${id}`, {
            method: "PATCH",
            body: JSON.stringify(flow),
        }),

    deleteContextFlow: (id: number): Promise<void> =>
        apiRequest(`/context-flows/${id}`, {
            method: "DELETE",
        }),

    // Agents
    getAgents: (): Promise<Agent[]> =>
        apiRequest("/agents/"),

    getAgent: (id: number): Promise<Agent> =>
        apiRequest(`/agents/${id}`),

    createAgent: (agent: AgentCreate): Promise<Agent> =>
        apiRequest("/agents/", {
            method: "POST",
            body: JSON.stringify(agent),
        }),

    updateAgent: (id: number, agent: Partial<Agent>): Promise<Agent> =>
        apiRequest(`/agents/${id}`, {
            method: "PATCH",
            body: JSON.stringify(agent),
        }),

    deleteAgent: (id: number): Promise<void> =>
        apiRequest(`/agents/${id}`, {
            method: "DELETE",
        }),

    // Sessions
    createSession: (agentId: number): Promise<Session> =>
        apiRequest("/sessions/", {
            method: "POST",
            body: JSON.stringify({ agent_id: agentId }),
        }),

    getMessages: (sessionId: number): Promise<Session> =>
        apiRequest(`/sessions/${sessionId}`),

    sendMessage: (sessionId: number, content: string): Promise<Message> =>
        apiRequest(`/sessions/${sessionId}/messages/`, {
            method: "POST",
            body: JSON.stringify({ role: "user", content }),
        }),
};
