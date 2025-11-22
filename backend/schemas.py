from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime

class ContextLayerBase(BaseModel):
    name: str
    content: str
    layer_order: int
    layer_type: str
    layer_metadata: Optional[Any] = None

class ContextLayerCreate(ContextLayerBase):
    pass

class ContextLayer(ContextLayerBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

class AgentBase(BaseModel):
    name: str
    description: Optional[str] = None
    model_config_json: Any

class AgentCreate(AgentBase):
    pass

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    model_config_json: Optional[Any] = None

class Agent(AgentBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class MessageBase(BaseModel):
    role: str
    content: str

class MessageCreate(MessageBase):
    pass

class Message(MessageBase):
    id: int
    session_id: int
    created_at: datetime

    class Config:
        orm_mode = True

class SessionBase(BaseModel):
    name: Optional[str] = None
    agent_id: int

class SessionCreate(SessionBase):
    pass

class Session(SessionBase):
    id: int
    created_at: datetime
    messages: List[Message] = Field(default_factory=list)

    class Config:
        orm_mode = True

class ContextFlowBase(BaseModel):
    name: str
    description: Optional[str] = None
    flow_json: Any

class ContextFlowCreate(ContextFlowBase):
    pass

class ContextFlowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    flow_json: Optional[Any] = None

class ContextFlow(ContextFlowBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True
