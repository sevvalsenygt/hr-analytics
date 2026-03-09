#!/usr/bin/env python3
"""
Show server information for cross-device access
"""

import socket
import subprocess
import platform

def get_local_ip():
    """Get the local IP address of the machine"""
    try:
        # Connect to a remote address to determine local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except Exception:
        return "127.0.0.1"

def get_hostname():
    """Get the hostname of the machine"""
    return socket.gethostname()

def show_server_info():
    """Display server connection information"""
    local_ip = get_local_ip()
    hostname = get_hostname()
    
    print("🌐 Server Connection Information")
    print("=" * 50)
    print(f"Hostname: {hostname}")
    print(f"Local IP: {local_ip}")
    print(f"Platform: {platform.system()} {platform.release()}")
    print()
    
    print("📡 Server URLs for other devices:")
    print("-" * 30)
    print(f"Frontend (React):")
    print(f"  • HTTP:  http://{local_ip}:3000")
    print(f"  • HTTPS: https://{local_ip}:3000")
    print()
    print(f"API Backend:")
    print(f"  • HTTP:  http://{local_ip}:8000")
    print(f"  • HTTPS: https://{local_ip}:8000")
    print()
    print(f"WebRTC Signaling:")
    print(f"  • WS:    ws://{local_ip}:8003")
    print(f"  • WSS:   wss://{local_ip}:8003")
    print()
    
    print("🔧 To start servers:")
    print("-" * 20)
    print("1. Start API Backend:")
    print(f"   python api_backend.py")
    print()
    print("2. Start WebRTC Server:")
    print(f"   python webrtc_server.py")
    print()
    print("3. Start Frontend:")
    print(f"   cd src && npm start")
    print()
    
    print("⚠️  Important Notes:")
    print("-" * 20)
    print("• Make sure your firewall allows connections on ports 3000, 8000, and 8003")
    print("• For HTTPS/WSS, generate SSL certificates first")
    print("• Other devices must be on the same network")
    print("• Use the Local IP address (not localhost) from other devices")

if __name__ == "__main__":
    show_server_info() 