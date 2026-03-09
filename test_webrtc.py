#!/usr/bin/env python3
"""
Simple test script for WebRTC signaling server
"""

import requests
import json
import time

def test_webrtc_server():
    """Test the WebRTC signaling server endpoints"""
    
    base_url = "http://localhost:8003"
    
    print("🧪 Testing WebRTC Signaling Server...")
    print("=" * 50)
    
    # Test 1: Health check
    print("1. Testing health endpoint...")
    try:
        response = requests.get(f"{base_url}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Health check passed")
            print(f"   📊 Active connections: {data.get('active_connections', 0)}")
            print(f"   📊 Active rooms: {data.get('active_rooms', 0)}")
        else:
            print(f"   ❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Health check error: {e}")
        return False
    
    # Test 2: Room status (non-existent room)
    print("\n2. Testing room status endpoint...")
    try:
        test_room = "test-room-123"
        response = requests.get(f"{base_url}/rooms/{test_room}/status")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Room status check passed")
            print(f"   📊 Room: {data.get('room_id')}")
            print(f"   📊 Participants: {data.get('participants', 0)}")
        else:
            print(f"   ❌ Room status check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Room status check error: {e}")
        return False
    
    print("\n🎉 All tests passed! WebRTC server is ready.")
    print("\n📋 Next steps:")
    print("   1. Start the frontend: npm start")
    print("   2. Schedule an interview in the HR dashboard")
    print("   3. Click 'Mülakata Katıl' to test the video interview")
    
    return True

if __name__ == "__main__":
    test_webrtc_server() 