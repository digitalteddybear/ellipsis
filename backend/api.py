from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
import crud, models, schemas
from database import SessionLocal, engine
from agent_runtime import AgentRuntime
import json

models.Base.metadata.create_all(bind=engine)

router = APIRouter()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/context-layers/", response_model=schemas.ContextLayer)
def create_context_layer(layer: schemas.ContextLayerCreate, db: Session = Depends(get_db)):
    return crud.create_context_layer(db=db, layer=layer)

@router.get("/context-layers/", response_model=List[schemas.ContextLayer])
def read_context_layers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_context_layers(db, skip=skip, limit=limit)

@router.post("/agents/", response_model=schemas.Agent)
def create_agent(agent: schemas.AgentCreate, db: Session = Depends(get_db)):
    return crud.create_agent(db=db, agent=agent)

@router.get("/agents/", response_model=List[schemas.Agent])
def read_agents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_agents(db, skip=skip, limit=limit)

@router.get("/agents/{agent_id}", response_model=schemas.Agent)
def read_agent(agent_id: int, db: Session = Depends(get_db)):
    db_agent = crud.get_agent(db, agent_id=agent_id)
    if db_agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")
    return db_agent

@router.patch("/agents/{agent_id}", response_model=schemas.Agent)
def update_agent(agent_id: int, agent: schemas.AgentUpdate, db: Session = Depends(get_db)):
    try:
        return crud.update_agent(db=db, agent_id=agent_id, agent=agent)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/agents/{agent_id}")
def delete_agent(agent_id: int, db: Session = Depends(get_db)):
    try:
        return crud.delete_agent(db=db, agent_id=agent_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/sessions/", response_model=schemas.Session)
def create_session(session: schemas.SessionCreate, db: Session = Depends(get_db)):
    return crud.create_session(db=db, session=session)

@router.get("/sessions/{session_id}", response_model=schemas.Session)
def read_session(session_id: int, db: Session = Depends(get_db)):
    db_session = crud.get_session(db, session_id=session_id)
    if db_session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return db_session

@router.post("/sessions/{session_id}/messages/", response_model=schemas.Message)
async def create_message(session_id: int, message: schemas.MessageCreate, db: Session = Depends(get_db)):
    """Create a message and generate agent response (non-streaming)"""
    # Get session and agent
    db_session = crud.get_session(db, session_id=session_id)
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    agent = db.query(models.Agent).filter(models.Agent.id == db_session.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    # Save user message
    user_message = crud.create_message(db=db, message=message, session_id=session_id)
    
    # Generate agent response
    try:
        runtime = AgentRuntime(agent)
        response_content = await runtime.execute(db_session, db, message.content)
        
        # Save agent response
        agent_message = schemas.MessageCreate(
            role="assistant",
            content=response_content
        )
        agent_msg = crud.create_message(db=db, message=agent_message, session_id=session_id)
        
        return agent_msg
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating response: {str(e)}")

@router.post("/sessions/{session_id}/chat/stream")
async def chat_stream(session_id: int, message: schemas.MessageCreate, db: Session = Depends(get_db)):
    """Stream agent response"""
    # Get session and agent
    db_session = crud.get_session(db, session_id=session_id)
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    agent = db.query(models.Agent).filter(models.Agent.id == db_session.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    # Save user message
    user_message = crud.create_message(db=db, message=message, session_id=session_id)
    
    async def generate():
        try:
            runtime = AgentRuntime(agent)
            full_response = ""
            
            async for chunk in runtime.generate_response(db_session, db, message.content, stream=True):
                full_response += chunk
                yield f"data: {json.dumps({'content': chunk})}\n\n"
            
            # Save complete agent response
            agent_message = schemas.MessageCreate(
                role="assistant",
                content=full_response
            )
            crud.create_message(db=db, message=agent_message, session_id=session_id)
            
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(generate(), media_type="text/event-stream")


@router.post("/context-flows/", response_model=schemas.ContextFlow)
def create_context_flow(flow: schemas.ContextFlowCreate, db: Session = Depends(get_db)):
    return crud.create_context_flow(db=db, flow=flow)

@router.get("/context-flows/", response_model=List[schemas.ContextFlow])
def read_context_flows(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_context_flows(db, skip=skip, limit=limit)

@router.get("/context-flows/{flow_id}", response_model=schemas.ContextFlow)
def read_context_flow(flow_id: int, db: Session = Depends(get_db)):
    db_flow = crud.get_context_flow(db, flow_id=flow_id)
    if db_flow is None:
        raise HTTPException(status_code=404, detail="ContextFlow not found")
    return db_flow

@router.patch("/context-flows/{flow_id}", response_model=schemas.ContextFlow)
def update_context_flow(flow_id: int, flow: schemas.ContextFlowUpdate, db: Session = Depends(get_db)):
    try:
        return crud.update_context_flow(db=db, flow_id=flow_id, flow=flow)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/context-flows/{flow_id}")
def delete_context_flow(flow_id: int, db: Session = Depends(get_db)):
    try:
        return crud.delete_context_flow(db=db, flow_id=flow_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

