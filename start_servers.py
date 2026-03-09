import subprocess
import sys
import time
import os
import argparse
from threading import Thread

def start_server(script_name, port, description, https_mode=False):
    """Start a server in a separate process"""
    try:
        print(f"Starting {description} on port {port}...")
        
        cmd = [sys.executable, script_name]
        if https_mode:
            cmd.append('--https')
            print(f"   Using HTTPS mode")
        
        process = subprocess.Popen(cmd, 
                                 stdout=subprocess.PIPE, 
                                 stderr=subprocess.PIPE,
                                 text=True)
        
        # Wait a bit for the server to start
        time.sleep(3)
        
        if process.poll() is None:
            protocol = "HTTPS" if https_mode else "HTTP"
            print(f"✅ {description} started successfully on port {port} ({protocol})")
        else:
            stdout, stderr = process.communicate()
            print(f"❌ Failed to start {description}")
            print(f"Error: {stderr}")
            
        return process
    except Exception as e:
        print(f"❌ Error starting {description}: {e}")
        return None

def main():
    parser = argparse.ArgumentParser(description='Start HR Analytics Servers')
    parser.add_argument('--https', action='store_true', help='Start servers with HTTPS/WSS (requires SSL certificates)')
    args = parser.parse_args()
    
    if args.https:
        print("🔐 Starting HR Analytics Servers with HTTPS/WSS...")
        print("Make sure you have SSL certificates (cert.pem and key.pem)")
    else:
        print("🚀 Starting HR Analytics Servers with HTTP/WS...")
    
    print("=" * 50)
    
    # Start the main API backend
    api_process = start_server("api_backend.py", 8000, "Main API Backend", args.https)
    
    # Start the WebRTC signaling server
    webrtc_process = start_server("webrtc_server.py", 8003, "WebRTC Signaling Server", args.https)
    
    if api_process and webrtc_process:
        print("\n🎉 All servers started successfully!")
        print("\n📋 Server Information:")
        
        if args.https:
            print("   • Main API Backend: https://localhost:8000")
            print("   • WebRTC Signaling: wss://localhost:8003")
        else:
            print("   • Main API Backend: http://localhost:8000")
            print("   • WebRTC Signaling: ws://localhost:8003")
            
        print("   • Frontend: http://localhost:3000")
        print("\n⏹️  Press Ctrl+C to stop all servers")
        
        try:
            # Keep the script running
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n🛑 Stopping servers...")
            api_process.terminate()
            webrtc_process.terminate()
            print("✅ All servers stopped")
    else:
        print("\n❌ Failed to start one or more servers")
        sys.exit(1)

if __name__ == "__main__":
    main() 