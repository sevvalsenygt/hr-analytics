# SSL Troubleshooting Guide

## Current Setup (Updated)
Your system is now configured to use HTTPS for all connections:
1. Your frontend is running on HTTPS (https://localhost:3000)
2. Your backend API is configured for HTTPS (https://localhost:8000)
3. Your WebRTC signaling server is configured for WSS (wss://localhost:8003)

## Requirements for HTTPS Setup

### 1. SSL Certificates
You need SSL certificates for your backend servers. For development, you can use self-signed certificates:

```bash
# Generate self-signed certificates
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

### 2. Backend Server Configuration
Your FastAPI backend needs to be configured to use HTTPS. Update your `main.py`:

```python
import uvicorn
from fastapi import FastAPI

app = FastAPI()

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        ssl_keyfile="key.pem",
        ssl_certfile="cert.pem"
    )
```

### 3. WebRTC Server Configuration
Your WebRTC signaling server also needs HTTPS. Update your `webrtc_server.py`:

```python
import uvicorn
from fastapi import FastAPI

app = FastAPI()

if __name__ == "__main__":
    uvicorn.run(
        "webrtc_server:app",
        host="0.0.0.0",
        port=8003,
        ssl_keyfile="key.pem",
        ssl_certfile="cert.pem"
    )
```

## Current Status
✅ **Updated**: API calls now use HTTPS
✅ **Updated**: WebSocket connections now use WSS
✅ **Updated**: All URLs in documentation updated to HTTPS

## Testing
1. Generate SSL certificates (see above)
2. Start your backend with HTTPS: `python main.py`
3. Start your WebRTC server with HTTPS: `python webrtc_server.py`
4. Start your frontend: `npm start` (or use HTTPS)
5. Try the video interview feature

## Browser Security
When using self-signed certificates:
1. **Chrome**: Click "Advanced" and "Proceed to localhost (unsafe)"
2. **Firefox**: Click "Advanced" and "Accept the Risk and Continue"
3. **Edge**: Click "Advanced" and "Continue to localhost (unsafe)"

## For Production
When deploying to production:
1. Use proper SSL certificates (Let's Encrypt, etc.)
2. Configure all servers to use HTTPS
3. Update the API base URL to use HTTPS
4. Update WebSocket connections to use WSS 