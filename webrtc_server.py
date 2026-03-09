from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import json
import uuid
from datetime import datetime
import ssl
import uvicorn
import argparse

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for cross-device access
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],  # Allow all headers
)

# Store active connections and rooms
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.rooms: Dict[str, List[str]] = {}  # room_id -> list of user_ids
        self.user_rooms: Dict[str, str] = {}  # user_id -> room_id

manager = ConnectionManager()

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await websocket.accept()
    manager.active_connections[user_id] = websocket
    print(f"User {user_id} connected to WebSocket")
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            print(f"Received message from {user_id}: {message['type']}")
            
            if message["type"] == "join_room":
                room_id = message["room_id"]
                print(f"User {user_id} joining room {room_id}")
                await join_room(user_id, room_id, websocket)
                
            elif message["type"] == "offer":
                room_id = manager.user_rooms.get(user_id)
                target_user_id = message.get("target_user_id")
                if room_id and target_user_id:
                    print(f"Sending offer from {user_id} to {target_user_id} in room {room_id}")
                    message["user_id"] = user_id
                    await send_to_user(target_user_id, message)
                else:
                    print(f"Invalid offer message: room_id={room_id}, target_user_id={target_user_id}")
                    
            elif message["type"] == "answer":
                room_id = manager.user_rooms.get(user_id)
                target_user_id = message.get("target_user_id")
                if room_id and target_user_id:
                    print(f"Sending answer from {user_id} to {target_user_id} in room {room_id}")
                    message["user_id"] = user_id
                    await send_to_user(target_user_id, message)
                else:
                    print(f"Invalid answer message: room_id={room_id}, target_user_id={target_user_id}")
                    
            elif message["type"] == "ice_candidate":
                room_id = manager.user_rooms.get(user_id)
                target_user_id = message.get("target_user_id")
                if room_id and target_user_id:
                    print(f"Sending ICE candidate from {user_id} to {target_user_id} in room {room_id}")
                    message["user_id"] = user_id
                    await send_to_user(target_user_id, message)
                else:
                    print(f"Invalid ICE candidate message: room_id={room_id}, target_user_id={target_user_id}")
                    
            elif message["type"] == "leave_room":
                print(f"User {user_id} leaving room")
                await leave_room(user_id)
                
    except WebSocketDisconnect:
        print(f"User {user_id} disconnected")
        await leave_room(user_id)
        if user_id in manager.active_connections:
            del manager.active_connections[user_id]

async def join_room(user_id: str, room_id: str, websocket: WebSocket):
    print(f"User {user_id} joining room {room_id}")
    
    # Remove user from previous room if any
    if user_id in manager.user_rooms:
        print(f"User {user_id} leaving previous room")
        await leave_room(user_id)
    
    # Add user to new room
    if room_id not in manager.rooms:
        manager.rooms[room_id] = []
        print(f"Created new room {room_id}")
    
    # Check if user is already in this room
    if user_id not in manager.rooms[room_id]:
        manager.rooms[room_id].append(user_id)
        print(f"User {user_id} added to room {room_id}")
    else:
        print(f"User {user_id} already in room {room_id}")
    
    manager.user_rooms[user_id] = room_id
    print(f"Room {room_id} now has {len(manager.rooms[room_id])} participants: {manager.rooms[room_id]}")
    
    # Notify other users in the room about the new user
    await broadcast_to_room_except_sender(room_id, user_id, {
        "type": "user_joined",
        "user_id": user_id
    })
    
    # Send list of existing users to the new user
    existing_users = [uid for uid in manager.rooms[room_id] if uid != user_id]
    print(f"Sending existing users to {user_id}: {existing_users}")
    await websocket.send_text(json.dumps({
        "type": "room_users",
        "users": existing_users
    }))

async def leave_room(user_id: str):
    if user_id in manager.user_rooms:
        room_id = manager.user_rooms[user_id]
        
        # Remove user from room
        if room_id in manager.rooms:
            if user_id in manager.rooms[room_id]:
                manager.rooms[room_id].remove(user_id)
            
            # If room is empty, remove it
            if not manager.rooms[room_id]:
                del manager.rooms[room_id]
        
        # Notify other users
        await broadcast_to_room_except_sender(room_id, user_id, {
            "type": "user_left",
            "user_id": user_id
        })
        
        del manager.user_rooms[user_id]

async def send_to_user(target_user_id: str, message: dict):
    """Send a message to a specific user"""
    print(f"=== SENDING MESSAGE TO USER ===")
    print(f"Target user: {target_user_id}")
    print(f"Message type: {message.get('type')}")
    print(f"From user: {message.get('user_id')}")
    
    if target_user_id in manager.active_connections:
        try:
            await manager.active_connections[target_user_id].send_text(json.dumps(message))
            print(f"✅ Successfully sent message to {target_user_id}")
        except Exception as e:
            print(f"❌ Failed to send message to {target_user_id}: {e}")
            # Remove disconnected user
            if target_user_id in manager.active_connections:
                del manager.active_connections[target_user_id]
            if target_user_id in manager.user_rooms:
                await leave_room(target_user_id)
    else:
        print(f"❌ User {target_user_id} not in active connections")

async def broadcast_to_room_except_sender(room_id: str, sender_id: str, message: dict):
    print(f"=== BROADCASTING MESSAGE ===")
    print(f"From: {sender_id}")
    print(f"To room: {room_id}")
    print(f"Message type: {message.get('type')}")
    print(f"Message content: {message}")
    
    if room_id in manager.rooms:
        print(f"Room {room_id} has users: {manager.rooms[room_id]}")
        recipients = [uid for uid in manager.rooms[room_id] if uid != sender_id]
        print(f"Recipients: {recipients}")
        
        for user_id in recipients:
            if user_id in manager.active_connections:
                print(f"Sending message to user {user_id}")
                try:
                    await manager.active_connections[user_id].send_text(json.dumps(message))
                    print(f"✅ Successfully sent message to {user_id}")
                except Exception as e:
                    print(f"❌ Failed to send message to {user_id}: {e}")
                    # Remove disconnected user
                    if user_id in manager.active_connections:
                        del manager.active_connections[user_id]
                    if user_id in manager.user_rooms:
                        await leave_room(user_id)
            else:
                print(f"❌ User {user_id} not in active connections")
    else:
        print(f"❌ Room {room_id} not found")

@app.get("/debug/rooms")
async def debug_rooms():
    """Debug endpoint to show all rooms and their participants"""
    return {
        "active_connections": len(manager.active_connections),
        "active_rooms": len(manager.rooms),
        "rooms": {
            room_id: {
                "participants": participants,
                "count": len(participants)
            }
            for room_id, participants in manager.rooms.items()
        },
        "user_rooms": manager.user_rooms
    }

@app.get("/rooms/{room_id}/status")
async def get_room_status(room_id: str):
    """Get the status of a room (number of participants)"""
    if room_id in manager.rooms:
        return {
            "room_id": room_id,
            "participants": len(manager.rooms[room_id]),
            "user_ids": manager.rooms[room_id]
        }
    else:
        return {
            "room_id": room_id,
            "participants": 0,
            "user_ids": []
        }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "active_connections": len(manager.active_connections),
        "active_rooms": len(manager.rooms)
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='WebRTC Signaling Server')
    parser.add_argument('--https', action='store_true', help='Run with HTTPS/WSS (requires SSL certificates)')
    parser.add_argument('--cert', default='cert.pem', help='SSL certificate file path')
    parser.add_argument('--key', default='key.pem', help='SSL key file path')
    args = parser.parse_args()
    
    if args.https:
        print("Starting WebRTC server with HTTPS (WSS) on port 8003")
        print("Make sure you have SSL certificates (cert.pem and key.pem)")
        uvicorn.run(
            app, 
            host="0.0.0.0", 
            port=8003,
            ssl_certfile=args.cert,
            ssl_keyfile=args.key
        )
    else:
        print("Starting WebRTC server with HTTP (WS) on port 8003")
        print("For production WSS support, run with --https flag and SSL certificates")
        print("Server will be accessible from other devices on the network")
        uvicorn.run(app, host="0.0.0.0", port=8003)

