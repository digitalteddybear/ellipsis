from sqlalchemy.orm import Session
import models, schemas

def get_context_layers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ContextLayer).order_by(models.ContextLayer.layer_order).offset(skip).limit(limit).all()

def create_context_layer(db: Session, layer: schemas.ContextLayerCreate):
    db_layer = models.ContextLayer(**layer.dict())
    db.add(db_layer)
    db.commit()
    db.refresh(db_layer)
    return db_layer

def get_agents(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Agent).offset(skip).limit(limit).all()

def get_agent(db: Session, agent_id: int):
    return db.query(models.Agent).filter(models.Agent.id == agent_id).first()

def create_agent(db: Session, agent: schemas.AgentCreate):
    db_agent = models.Agent(**agent.dict())
    db.add(db_agent)
    db.commit()
    db.refresh(db_agent)
    return db_agent

def update_agent(db: Session, agent_id: int, agent: schemas.AgentUpdate):
    db_agent = db.query(models.Agent).filter(models.Agent.id == agent_id).first()
    if not db_agent:
        raise ValueError(f"Agent with id {agent_id} not found")
    
    # Only update fields that are set
    update_data = agent.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_agent, key, value)
    
    db.commit()
    db.refresh(db_agent)
    return db_agent

def delete_agent(db: Session, agent_id: int):
    db_agent = db.query(models.Agent).filter(models.Agent.id == agent_id).first()
    if not db_agent:
        raise ValueError(f"Agent with id {agent_id} not found")
    
    # Check if agent has any sessions
    session_count = db.query(models.Session).filter(models.Session.agent_id == agent_id).count()
    if session_count > 0:
        raise ValueError(f"Cannot delete agent with active sessions. Found {session_count} session(s).")
    
    db.delete(db_agent)
    db.commit()
    return {"message": f"Agent {agent_id} deleted successfully"}


def create_session(db: Session, session: schemas.SessionCreate):
    # Validate agent exists
    agent = db.query(models.Agent).filter(models.Agent.id == session.agent_id).first()
    if not agent:
        raise ValueError(f"Agent with id {session.agent_id} not found")
        
    db_session = models.Session(**session.dict())
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

def get_session(db: Session, session_id: int):
    return db.query(models.Session).filter(models.Session.id == session_id).first()

def create_message(db: Session, message: schemas.MessageCreate, session_id: int):
    # Validate session exists
    session = get_session(db, session_id)
    if not session:
        raise ValueError(f"Session with id {session_id} not found")

    db_message = models.Message(**message.dict(), session_id=session_id)
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message

def get_context_flows(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ContextFlow).offset(skip).limit(limit).all()

def get_context_flow(db: Session, flow_id: int):
    return db.query(models.ContextFlow).filter(models.ContextFlow.id == flow_id).first()

def create_context_flow(db: Session, flow: schemas.ContextFlowCreate):
    db_flow = models.ContextFlow(**flow.dict())
    db.add(db_flow)
    db.commit()
    db.refresh(db_flow)
    return db_flow

def update_context_flow(db: Session, flow_id: int, flow: schemas.ContextFlowUpdate):
    db_flow = db.query(models.ContextFlow).filter(models.ContextFlow.id == flow_id).first()
    if not db_flow:
        raise ValueError(f"ContextFlow with id {flow_id} not found")
    
    update_data = flow.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_flow, key, value)
    
    db.commit()
    db.refresh(db_flow)
    return db_flow

def delete_context_flow(db: Session, flow_id: int):
    db_flow = db.query(models.ContextFlow).filter(models.ContextFlow.id == flow_id).first()
    if not db_flow:
        raise ValueError(f"ContextFlow with id {flow_id} not found")
    
    db.delete(db_flow)
    db.commit()
    return {"message": f"ContextFlow {flow_id} deleted successfully"}
