"""
Agent Runtime - Executes agents with LLM backends

Handles agent execution, message processing, and response generation.
"""

from typing import List, Dict, Any, Optional, AsyncIterator
from sqlalchemy.orm import Session
from models import Agent, Message, Session as ChatSession
from llm_backends import LLMFactory, LLMBackend
import json


class AgentRuntime:
    """Runtime for executing agents"""
    
    def __init__(self, agent: Agent):
        self.agent = agent
        self.backend: Optional[LLMBackend] = None
        self._initialize_backend()
    
    def _initialize_backend(self):
        """Initialize the LLM backend from agent config"""
        if self.agent.model_config_json:
            self.backend = LLMFactory.from_agent_config(self.agent.model_config_json)
        else:
            # Fallback to default OpenAI backend
            self.backend = LLMFactory.create_backend("openai", "gpt-4")
    
    def _build_messages(
        self,
        session: ChatSession,
        db: Session,
        new_message_content: str
    ) -> List[Dict[str, str]]:
        """
        Build message history for LLM
        
        Args:
            session: Chat session
            db: Database session
            new_message_content: New user message
        
        Returns:
            List of messages in OpenAI format
        """
        messages = []
        
        # Add system prompt if available
        system_prompt = self.agent.model_config_json.get("system_prompt")
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        
        # Add conversation history
        history = db.query(Message).filter(
            Message.session_id == session.id
        ).order_by(Message.created_at).all()
        
        for msg in history:
            messages.append({
                "role": msg.role,
                "content": msg.content
            })
        
        # Add new user message
        messages.append({"role": "user", "content": new_message_content})
        
        return messages
    
    async def generate_response(
        self,
        session: ChatSession,
        db: Session,
        user_message: str,
        stream: bool = False
    ) -> str | AsyncIterator[str]:
        """
        Generate a response from the agent
        
        Args:
            session: Chat session
            db: Database session
            user_message: User's message
            stream: Whether to stream the response
        
        Returns:
            Response string or async iterator of response chunks
        """
        if not self.backend:
            raise ValueError("Backend not initialized")
        
        messages = self._build_messages(session, db, user_message)
        
        # Get temperature from config
        temperature = self.agent.model_config_json.get("temperature", 0.7)
        max_tokens = self.agent.model_config_json.get("max_tokens")
        
        if stream:
            return self.backend.generate_stream(
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens
            )
        else:
            return await self.backend.generate(
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens
            )
    
    async def execute(
        self,
        session: ChatSession,
        db: Session,
        user_message: str
    ) -> str:
        """
        Execute agent and return response (non-streaming)
        
        Args:
            session: Chat session
            db: Database session
            user_message: User's message
        
        Returns:
            Agent's response
        """
        return await self.generate_response(session, db, user_message, stream=False)
