import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Grid,
  IconButton,
  Alert,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import {
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  CallEnd as CallEndIcon,
  ScreenShare as ScreenShareIcon,
  StopScreenShare as StopScreenShareIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';

const WebRTCVideoInterview = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  
  // State
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState({
    wsConnected: false,
    localStream: false,
    peerConnections: 0,
    remoteStreams: 0,
    connectionStates: {}
  });

  // Refs
  const localVideoRef = useRef();
  const remoteVideosRef = useRef({});
  const peerConnectionsRef = useRef({});
  const wsRef = useRef();
  const screenStreamRef = useRef(null);

  // Store pending peer connections if localStream is not ready
  const pendingPeerConnectionsRef = useRef([]);

  // Generate unique user ID
  const userId = `user_${Math.random().toString(36).substr(2, 9)}`;

  useEffect(() => {
    initializeWebRTC();
    return () => {
      cleanup();
    };
  }, []);

  // Monitor remote streams changes
  useEffect(() => {
    console.log('=== REMOTE STREAMS CHANGED ===');
    console.log('Remote streams:', Object.keys(remoteStreams));
    console.log('Remote streams count:', Object.keys(remoteStreams).length);
    Object.entries(remoteStreams).forEach(([userId, stream]) => {
      console.log(`Stream for ${userId}:`, stream);
      console.log(`Tracks for ${userId}:`, stream.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
      const videoEl = remoteVideosRef.current[userId];
      if (videoEl && videoEl.srcObject !== stream) {
        console.log(`Setting srcObject for user ${userId}`);
        videoEl.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  // Update: Only add tracks to peer connections after localStream is available
  useEffect(() => {
    if (localStream) {
      // Add tracks to all existing peer connections that don't have them yet
      Object.entries(peerConnectionsRef.current).forEach(([remoteUserId, pc]) => {
        if (pc.getSenders().length === 0) {
          console.log('Adding local stream tracks to existing peer connection:', remoteUserId);
          localStream.getTracks().forEach(track => {
            console.log('Adding track:', track.kind, track.id);
            pc.addTrack(track, localStream);
          });
        }
      });
    }
  }, [localStream]);

  const initializeWebRTC = async () => {
    try {
      setLoading(true);
      
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      setLocalStream(stream);
      setDebugInfo(prev => ({ ...prev, localStream: true }));
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Connect to signaling server
      await connectToSignalingServer();
      
      setLoading(false);
    } catch (err) {
      console.error('Error initializing WebRTC:', err);
      setError('Failed to access camera and microphone. Please check permissions.');
      setLoading(false);
    }
  };

  const connectToSignalingServer = () => {
    return new Promise((resolve, reject) => {
      // Get the current host from the browser URL
      const host = window.location.hostname;
      const port = '8003'; // WebRTC signaling server port
      
      // Use WSS for secure connections
      const wsUrl = `wss://${host}:${port}/ws/${userId}`;
      console.log('Connecting to WebSocket:', wsUrl);
      
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('Connected to signaling server');
        wsRef.current = ws;
        setDebugInfo(prev => ({ ...prev, wsConnected: true }));
        
        // Join the room
        ws.send(JSON.stringify({
          type: 'join_room',
          room_id: meetingId
        }));
        
        resolve();
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        handleSignalingMessage(message);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setDebugInfo(prev => ({ ...prev, wsConnected: false }));
        reject(error);
      };

      ws.onclose = () => {
        console.log('Disconnected from signaling server');
        setIsConnected(false);
        setDebugInfo(prev => ({ ...prev, wsConnected: false }));
      };
    });
  };

  const handleSignalingMessage = async (message) => {
    console.log('Received signaling message:', message);
    
    switch (message.type) {
      case 'room_users':
        console.log('Room users:', message.users);
        console.log('Current user ID:', userId);
        setParticipants(message.users);
        // For each existing user, create peer connection and send offer (you are initiator)
        for (const remoteUserId of message.users) {
          if (remoteUserId !== userId) {
            if (!localStream) {
              // Queue if localStream not ready
              if (!pendingPeerConnectionsRef.current.some(e => e.remoteUserId === remoteUserId)) {
                pendingPeerConnectionsRef.current.push({remoteUserId, initiator: true});
              }
              continue;
            }
            console.log('Creating peer connection for:', remoteUserId, '(initiator)');
            await createPeerConnection(remoteUserId, true);
          }
        }
        setIsConnected(true);
        break;

      case 'user_joined':
        console.log('User joined:', message.user_id);
        if (message.user_id !== userId) {
          setParticipants(prev => [...prev, message.user_id]);
          if (!localStream) {
            // Queue if localStream not ready
            if (!pendingPeerConnectionsRef.current.some(e => e.remoteUserId === message.user_id)) {
              pendingPeerConnectionsRef.current.push({remoteUserId: message.user_id, initiator: false});
            }
            break;
          }
          console.log('Creating peer connection for:', message.user_id, '(not initiator)');
          await createPeerConnection(message.user_id, false);
        }
        break;

      case 'user_left':
        console.log('User left:', message.user_id);
        setParticipants(prev => prev.filter(id => id !== message.user_id));
        closePeerConnection(message.user_id);
        break;

      case 'offer':
        console.log('Received offer from:', message.user_id);
        await handleOffer(message);
        break;

      case 'answer':
        console.log('Received answer from:', message.user_id);
        await handleAnswer(message);
        break;

      case 'ice_candidate':
        console.log('Received ICE candidate from:', message.user_id);
        await handleIceCandidate(message);
        break;
    }
  };

  const createPeerConnection = async (remoteUserId, initiator = false) => {
    let peerConnection = peerConnectionsRef.current[remoteUserId];
    if (peerConnection) {
      console.log('Peer connection already exists for:', remoteUserId);
      return peerConnection;
    }

    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };

    console.log('Using ICE configuration:', configuration);

    peerConnection = new RTCPeerConnection(configuration);
    peerConnectionsRef.current[remoteUserId] = peerConnection;

    // Add local stream tracks if available
    if (localStream) {
      console.log('Adding local stream tracks to peer connection');
      localStream.getTracks().forEach(track => {
        console.log('Adding track:', track.kind, track.id);
        peerConnection.addTrack(track, localStream);
      });
    } else {
      console.log('Local stream not ready, will add tracks later:', remoteUserId);
    }

    // Handle incoming streams
    peerConnection.ontrack = (event) => {
      console.log('=== ONTRACK EVENT ===');
      console.log('Received remote track:', event.track.kind, event.track.id);
      console.log('Track enabled:', event.track.enabled);
      console.log('Track muted:', event.track.muted);
      console.log('Remote streams:', event.streams);
      console.log('Stream count:', event.streams.length);
      
      if (event.streams && event.streams.length > 0) {
        const stream = event.streams[0];
        console.log('Stream ID:', stream.id);
        console.log('Stream tracks:', stream.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
        
        setRemoteStreams(prev => {
          console.log('Setting remote stream for user:', remoteUserId);
          console.log('Previous remote streams:', Object.keys(prev));
          const newStreams = {
            ...prev,
            [remoteUserId]: stream
          };
          console.log('New remote streams:', Object.keys(newStreams));
          return newStreams;
        });
      } else {
        console.warn('No streams in ontrack event');
      }
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('Sending ICE candidate to:', remoteUserId);
        console.log('ICE candidate:', event.candidate);
        wsRef.current.send(JSON.stringify({
          type: 'ice_candidate',
          candidate: event.candidate,
          target_user_id: remoteUserId
        }));
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log('=== CONNECTION STATE CHANGE ===');
      console.log('User:', remoteUserId);
      console.log('Connection state:', peerConnection.connectionState);
      console.log('ICE connection state:', peerConnection.iceConnectionState);
      console.log('Signaling state:', peerConnection.signalingState);
      
      setDebugInfo(prev => ({
        ...prev,
        connectionStates: {
          ...prev.connectionStates,
          [remoteUserId]: peerConnection.connectionState
        }
      }));
      
      // Apply pending ICE candidates when connection is ready
      if (peerConnection.connectionState === 'connected' || peerConnection.connectionState === 'checking') {
        applyPendingIceCandidates(remoteUserId);
      }
    };

    // Handle ICE connection state changes
    peerConnection.oniceconnectionstatechange = () => {
      console.log('=== ICE CONNECTION STATE CHANGE ===');
      console.log('User:', remoteUserId);
      console.log('ICE connection state:', peerConnection.iceConnectionState);
      console.log('Connection state:', peerConnection.connectionState);
    };

    // Add any pending ICE candidates
    if (peerConnectionsRef.current.pendingIceCandidates && 
        peerConnectionsRef.current.pendingIceCandidates[remoteUserId]) {
      console.log('Adding pending ICE candidates for:', remoteUserId);
      peerConnectionsRef.current.pendingIceCandidates[remoteUserId].forEach(async (candidate) => {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          console.log('Added pending ICE candidate');
        } catch (err) {
          console.error('Error adding pending ICE candidate:', err);
        }
      });
      delete peerConnectionsRef.current.pendingIceCandidates[remoteUserId];
    }

    // After creating the peer connection, always apply any pending ICE candidates
    await applyPendingIceCandidates(remoteUserId);

    // Only send offer if initiator
    if (initiator) {
      try {
        console.log('Creating offer for:', remoteUserId);
        const offer = await peerConnection.createOffer();
        console.log('Offer created:', offer);
        await peerConnection.setLocalDescription(offer);
        
        console.log('Sending offer to:', remoteUserId);
        wsRef.current.send(JSON.stringify({
          type: 'offer',
          offer: offer,
          target_user_id: remoteUserId
        }));
      } catch (err) {
        console.error('Error creating offer for', remoteUserId, ':', err);
      }
    }
    
    return peerConnection;
  };

  const handleOffer = async (message) => {
    console.log('Handling offer from:', message.user_id);
    let peerConnection = peerConnectionsRef.current[message.user_id];
    
    // Create peer connection if it doesn't exist
    if (!peerConnection) {
      console.log('Creating peer connection for incoming offer from:', message.user_id);
      peerConnection = await createPeerConnection(message.user_id);
    }
    
    if (peerConnection) {
      try {
        // Check if we already have a remote description
        if (peerConnection.remoteDescription) {
          console.log('Already have remote description, ignoring duplicate offer');
          return;
        }
        
        console.log('Setting remote description (offer)');
        await peerConnection.setRemoteDescription(new RTCSessionDescription(message.offer));
        
        console.log('Creating answer');
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        
        console.log('Sending answer to:', message.user_id);
        wsRef.current.send(JSON.stringify({
          type: 'answer',
          answer: answer,
          target_user_id: message.user_id
        }));
      } catch (err) {
        console.error('Error handling offer from', message.user_id, ':', err);
      }
    } else {
      console.error('Failed to create peer connection for user:', message.user_id);
    }
  };

  const handleAnswer = async (message) => {
    console.log('Handling answer from:', message.user_id);
    const peerConnection = peerConnectionsRef.current[message.user_id];
    if (peerConnection) {
      try {
        // Check if we already have a remote description
        if (peerConnection.remoteDescription) {
          console.log('Already have remote description, ignoring duplicate answer');
          return;
        }
        
        // Check if we have a local description (offer)
        if (!peerConnection.localDescription) {
          console.log('No local description, ignoring answer');
          return;
        }
        
        console.log('Setting remote description (answer)');
        await peerConnection.setRemoteDescription(new RTCSessionDescription(message.answer));
      } catch (err) {
        console.error('Error handling answer from', message.user_id, ':', err);
      }
    } else {
      console.warn('No peer connection found for answer from user:', message.user_id, '- this might be normal if connection was created after offer');
    }
  };

  const handleIceCandidate = async (message) => {
    console.log('Handling ICE candidate from:', message.user_id);
    let peerConnection = peerConnectionsRef.current[message.user_id];
    if (!peerConnection) {
      console.log('No peer connection for ICE candidate, creating one (not initiator):', message.user_id);
      peerConnection = await createPeerConnection(message.user_id, false);
    }
    if (peerConnection) {
      try {
        // Check if connection is in a state where we can add ICE candidates
        if (peerConnection.remoteDescription && peerConnection.remoteDescription.type === 'offer') {
          console.log('Adding ICE candidate');
          await peerConnection.addIceCandidate(new RTCIceCandidate(message.candidate));
        } else {
          console.log('Connection not ready for ICE candidates, storing for later');
          // Store ICE candidate for later use
          if (!peerConnectionsRef.current.pendingIceCandidates) {
            peerConnectionsRef.current.pendingIceCandidates = {};
          }
          if (!peerConnectionsRef.current.pendingIceCandidates[message.user_id]) {
            peerConnectionsRef.current.pendingIceCandidates[message.user_id] = [];
          }
          peerConnectionsRef.current.pendingIceCandidates[message.user_id].push(message.candidate);
        }
      } catch (err) {
        console.error('Error adding ICE candidate from', message.user_id, ':', err);
      }
    } else {
      console.warn('No peer connection found for ICE candidate from user:', message.user_id, '- storing for later');
      // Store ICE candidate for later use
      if (!peerConnectionsRef.current.pendingIceCandidates) {
        peerConnectionsRef.current.pendingIceCandidates = {};
      }
      if (!peerConnectionsRef.current.pendingIceCandidates[message.user_id]) {
        peerConnectionsRef.current.pendingIceCandidates[message.user_id] = [];
      }
      peerConnectionsRef.current.pendingIceCandidates[message.user_id].push(message.candidate);
    }
  };

  const closePeerConnection = (remoteUserId) => {
    const peerConnection = peerConnectionsRef.current[remoteUserId];
    if (peerConnection) {
      peerConnection.close();
      delete peerConnectionsRef.current[remoteUserId];
    }
    
    setRemoteStreams(prev => {
      const newStreams = { ...prev };
      delete newStreams[remoteUserId];
      return newStreams;
    });
  };

  const applyPendingIceCandidates = async (remoteUserId) => {
    if (peerConnectionsRef.current.pendingIceCandidates && 
        peerConnectionsRef.current.pendingIceCandidates[remoteUserId]) {
      console.log('Applying pending ICE candidates for:', remoteUserId);
      const peerConnection = peerConnectionsRef.current[remoteUserId];
      if (peerConnection) {
        for (const candidate of peerConnectionsRef.current.pendingIceCandidates[remoteUserId]) {
          try {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            console.log('Applied pending ICE candidate');
          } catch (err) {
            console.error('Error applying pending ICE candidate:', err);
          }
        }
        delete peerConnectionsRef.current.pendingIceCandidates[remoteUserId];
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false
        });
        
        screenStreamRef.current = screenStream;
        const videoTrack = screenStream.getVideoTracks()[0];
        
        // Replace video track in all peer connections
        Object.values(peerConnectionsRef.current).forEach(pc => {
          const sender = pc.getSenders().find(s => s.track?.kind === 'video');
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        });
        
        setIsScreenSharing(true);
      } else {
        // Stop screen sharing
        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach(track => track.stop());
          screenStreamRef.current = null;
        }
        
        // Restore camera video track
        if (localStream) {
          const videoTrack = localStream.getVideoTracks()[0];
          Object.values(peerConnectionsRef.current).forEach(pc => {
            const sender = pc.getSenders().find(s => s.track?.kind === 'video');
            if (sender && videoTrack) {
              sender.replaceTrack(videoTrack);
            }
          });
        }
        
        setIsScreenSharing(false);
      }
    } catch (err) {
      console.error('Error toggling screen share:', err);
    }
  };

  const endCall = () => {
    cleanup();
    navigate('/company/jobs');
  };

  const cleanup = () => {
    // Close all peer connections
    Object.values(peerConnectionsRef.current).forEach(pc => pc.close());
    peerConnectionsRef.current = {};

    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }

    // Stop screen share
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
    }

    // Close WebSocket connection
    if (wsRef.current) {
      wsRef.current.close();
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Video Interview
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Meeting ID: {meetingId}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Participants: {participants.length + 1}
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {/* Local Video */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                You
              </Typography>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                style={{
                  width: '100%',
                  height: '300px',
                  backgroundColor: '#000',
                  borderRadius: '8px'
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Remote Videos */}
        {Object.entries(remoteStreams).map(([userId, stream]) => (
          <Grid item xs={12} md={6} key={userId}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Participant {userId.slice(-4)}
                </Typography>
                <video
                  ref={el => {
                    if (el) {
                      remoteVideosRef.current[userId] = el;
                      console.log('Setting video srcObject for user:', userId);
                      console.log('Stream:', stream);
                      console.log('Stream tracks:', stream.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
                      //el.srcObject = stream;
                      console.log('Video srcObject set for user:', userId);
                    }
                  }}
                  autoPlay
                  playsInline
                  style={{
                    width: '100%',
                    height: '300px',
                    backgroundColor: '#000',
                    borderRadius: '8px'
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Controls */}
      <Paper sx={{ p: 2, mt: 3 }}>
        <Box display="flex" justifyContent="center" gap={2}>
          <IconButton
            onClick={toggleVideo}
            color={isVideoEnabled ? 'primary' : 'error'}
            size="large"
          >
            {isVideoEnabled ? <VideocamIcon /> : <VideocamOffIcon />}
          </IconButton>

          <IconButton
            onClick={toggleAudio}
            color={isAudioEnabled ? 'primary' : 'error'}
            size="large"
          >
            {isAudioEnabled ? <MicIcon /> : <MicOffIcon />}
          </IconButton>

          <IconButton
            onClick={toggleScreenShare}
            color={isScreenSharing ? 'secondary' : 'primary'}
            size="large"
          >
            {isScreenSharing ? <StopScreenShareIcon /> : <ScreenShareIcon />}
          </IconButton>

          <IconButton
            onClick={endCall}
            color="error"
            size="large"
          >
            <CallEndIcon />
          </IconButton>
        </Box>
      </Paper>

      {/* Debug Panel */}
      <Paper sx={{ p: 2, mt: 2, bgcolor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom>
          Debug Information
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Typography variant="body2">
              WebSocket: {debugInfo.wsConnected ? '✅ Connected' : '❌ Disconnected'}
            </Typography>
          </Grid>
          <Grid item xs={6} md={3}>
            <Typography variant="body2">
              Local Stream: {debugInfo.localStream ? '✅ Active' : '❌ Not Available'}
            </Typography>
          </Grid>
          <Grid item xs={6} md={3}>
            <Typography variant="body2">
              Peer Connections: {Object.keys(peerConnectionsRef.current).length}
            </Typography>
          </Grid>
          <Grid item xs={6} md={3}>
            <Typography variant="body2">
              Remote Streams: {Object.keys(remoteStreams).length}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2">
              Participants: {participants.join(', ') || 'None'}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2">
              Connection States: {Object.entries(peerConnectionsRef.current).map(([userId, pc]) => 
                `${userId}: ${pc.connectionState}`
              ).join(', ') || 'None'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default WebRTCVideoInterview; 