# WebRTC Video Interview System

This document explains the WebRTC-based video interview system integrated into the HR Analytics platform.

## Overview

The WebRTC video interview system allows HR managers to conduct video interviews directly within the platform without relying on external services like Google Meet or Zoom. The system provides:

- **Peer-to-peer video calls** using WebRTC
- **Real-time signaling** via WebSocket connections
- **Screen sharing** capabilities
- **Audio/video controls** (mute, camera on/off)
- **Secure meeting rooms** with unique IDs

## Architecture

### Components

1. **WebRTC Signaling Server** (`webrtc_server.py`)
   - Handles WebSocket connections
   - Manages room creation and participant joining
   - Routes signaling messages between peers

2. **Video Interview Component** (`WebRTCVideoInterview.jsx`)
   - React component for the video interface
   - Handles WebRTC peer connections
   - Provides user controls for video/audio

3. **Backend Integration** (`api_backend.py`)
   - Generates unique meeting URLs
   - Stores meeting information in database

### Flow

1. **Interview Scheduling**: HR manager schedules an interview
2. **Meeting URL Generation**: System creates a unique meeting URL
3. **Participant Joining**: Both interviewer and candidate join via the URL
4. **WebRTC Connection**: Peers establish direct video/audio connection
5. **Interview Conduct**: Real-time video interview with controls

## Setup Instructions

### 1. Install Dependencies

```bash
# Install WebRTC server dependencies
pip install -r requirements_webrtc.txt

# Install main backend dependencies (if not already installed)
pip install -r requirements.txt
```

### 2. Start Servers

#### Option A: Start Both Servers Together
```bash
python start_servers.py
```

#### Option B: Start Servers Separately
```bash
# Terminal 1: Start main API backend
python api_backend.py

# Terminal 2: Start WebRTC signaling server
python webrtc_server.py
```

### 3. Start Frontend
```bash
cd src
npm start
```

## Usage

### For HR Managers

1. **Schedule Interview**:
   - Go to Job Applications
   - Click "Move to Next Stage" → "Interview Scheduled"
   - System generates meeting URL automatically

2. **Join Interview**:
   - Click "Mülakata Katıl" (Join Interview) button
   - Allow camera/microphone permissions
   - Wait for candidate to join

### For Candidates

1. **Receive Meeting Link**:
   - Get meeting URL from HR manager
   - Click the link to join

2. **Join Interview**:
   - Allow camera/microphone permissions
   - Enter the virtual interview room

## Features

### Video Controls
- **Camera Toggle**: Turn video on/off
- **Microphone Toggle**: Mute/unmute audio
- **Screen Share**: Share screen with other participants
- **End Call**: Leave the interview

### Technical Features
- **STUN Servers**: For NAT traversal
- **Automatic Reconnection**: Handles connection drops
- **Multiple Participants**: Support for multiple interviewers
- **Responsive Design**: Works on desktop and mobile

## Security Considerations

- **Unique Meeting IDs**: Each meeting has a unique identifier
- **No Persistent Storage**: Video streams are not recorded or stored
- **HTTPS Required**: For production, ensure HTTPS is enabled
- **Permission-based Access**: Only authorized users can join meetings

## Troubleshooting

### Common Issues

1. **Camera/Microphone Not Working**
   - Check browser permissions
   - Ensure no other applications are using the devices
   - Try refreshing the page

2. **Connection Issues**
   - Check internet connection
   - Ensure WebRTC signaling server is running
   - Check firewall settings

3. **Video Quality Issues**
   - Check internet bandwidth
   - Close other bandwidth-intensive applications
   - Try reducing video quality in browser settings

### Debug Information

- **WebRTC Signaling Server**: http://localhost:8003/health
- **Main API Backend**: http://localhost:8000/docs
- **Browser Console**: Check for WebRTC connection errors

## Development

### Adding New Features

1. **Custom Controls**: Add new buttons to the video interface
2. **Recording**: Implement video recording (requires additional setup)
3. **Chat**: Add text chat functionality
4. **File Sharing**: Allow document sharing during interviews

### Testing

```bash
# Test WebRTC server
curl http://localhost:8003/health

# Test room status
curl http://localhost:8003/rooms/test-room/status
```

## Production Deployment

### Requirements

1. **HTTPS**: Required for WebRTC in production
2. **TURN Servers**: For users behind restrictive firewalls
3. **Load Balancing**: For multiple signaling server instances
4. **Monitoring**: Track connection quality and server health

### Environment Variables

```bash
# WebRTC Server
WEBRTC_HOST=0.0.0.0
WEBRTC_PORT=8003

# Main API Backend
API_HOST=0.0.0.0
API_PORT=8000
DATABASE_URL=your_database_url
```

## Support

For technical support or feature requests, please contact the development team or create an issue in the project repository. 