#!/usr/bin/env python3
"""
Test script to check WebRTC room status
"""
import requests
import json

def test_room_status(room_id):
    """Test the room status endpoint"""
    try:
        # Test room status
        response = requests.get(f"https://localhost:8003/rooms/{room_id}/status", verify=False)
        print(f"Room {room_id} status:")
        print(json.dumps(response.json(), indent=2))
        
        # Test debug rooms
        response = requests.get("https://localhost:8003/debug/rooms", verify=False)
        print(f"\nAll rooms debug info:")
        print(json.dumps(response.json(), indent=2))
        
    except Exception as e:
        print(f"Error testing room status: {e}")

if __name__ == "__main__":
    import sys
    room_id = sys.argv[1] if len(sys.argv) > 1 else "2315f331"
    test_room_status(room_id) 