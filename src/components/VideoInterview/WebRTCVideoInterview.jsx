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
  TextField,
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
import { analyzeEmotionFromImage, sendEmotionEvent, sendEmotionTimeline } from '../../services/api';
import { useRole } from '../../contexts/RoleContext';

const analyzeEmotionFromImageWithMeetingId = async (meetingId, imageBlob) => {
  const formData = new FormData();
  formData.append('meeting_id', meetingId);
  formData.append('image', imageBlob, 'frame.jpg');
  const response = await fetch('https://192.168.1.179:8000/analyze', {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) throw new Error('Emotion API error');
  return await response.json(); // { timeline: [...] }
};

const WebRTCVideoInterview = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { role } = useRole();
  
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
  const [serverIP, setServerIP] = useState('');
  const [showServerConfig, setShowServerConfig] = useState(false);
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

  // Store pending ICE candidates and peer connections
  const pendingIceCandidatesRef = useRef({});
  const pendingPeerConnectionsRef = useRef([]);

  // Generate unique user ID
  const userId = `user_${Math.random().toString(36).substr(2, 9)}`;

  // At the top of the component, add a unique instance ID for debugging remounts
  const instanceId = useRef(Math.random().toString(36).substr(2, 9));

  const userLeftTimers = useRef({}); // Track debounce timers for user_left

  // Add at the top of the component
  const reconnectionAttemptsRef = useRef({}); // Track reconnection attempts per user
  const MAX_RECONNECTION_ATTEMPTS = 3;

  // Add at the top of the component
  const makingOfferRef = useRef({});
  const ignoreOfferRef = useRef({});

  const emotionTimelineRef = useRef([]); // Add at the top of the component

  // Redirect to meeting entry if role is not set
  React.useEffect(() => {
    if (!role) {
      navigate('/meeting');
    }
  }, [role, navigate]);

  useEffect(() => {
    console.log(`[WebRTC] MOUNT instanceId=${instanceId.current}`);
    // Check if server IP is configured
    const savedServerIP = localStorage.getItem('webrtc_server_ip');
    if (savedServerIP) {
      setServerIP(savedServerIP);
      initializeWebRTC(savedServerIP);
    } else {
      // Try to detect if we're on localhost or need server IP
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        //setShowServerConfig(true);
        //setLoading(false);
        setServerIP(window.location.hostname);
        initializeWebRTC(window.location.hostname);
      } else {
        // Use current hostname as server IP
        setServerIP(window.location.hostname);
        initializeWebRTC(window.location.hostname);
      }
    }
    
    return () => {
      console.warn(`[WebRTC] UNMOUNT instanceId=${instanceId.current}`);
      cleanup();
    };
  }, []);

  // Monitor remote streams changes and update video elements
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
        // Force play in case autoplay doesn't work
        videoEl.play().catch(e => {
          console.error(`Video play failed for user ${userId}:`, e);
          // Retry play after a short delay
          setTimeout(() => {
            if (videoEl.srcObject === stream) {
              videoEl.play().catch(retryError => 
                console.error(`Video play retry failed for user ${userId}:`, retryError)
              );
            }
          }, 1000);
        });
      }
    });
  }, [remoteStreams]);

  // Add tracks to peer connections after localStream is available
  useEffect(() => {
    if (localStream) {
      // Process any pending peer connections
      pendingPeerConnectionsRef.current.forEach(({ remoteUserId, initiator }) => {
        if (!peerConnectionsRef.current[remoteUserId]) {
          console.log('Creating pending peer connection for:', remoteUserId, 'initiator:', initiator);
          createPeerConnection(remoteUserId, initiator);
        }
      });
      pendingPeerConnectionsRef.current = [];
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

  // Ensure local video element is properly set up when localStream is available
  useEffect(() => {
    if (localStream && localVideoRef.current) {
      console.log('[WebRTC] Setting up local video element with stream');
      localVideoRef.current.srcObject = localStream;
      
      // Force play to ensure video starts
      localVideoRef.current.play().catch(e => {
        console.warn('[WebRTC] Local video play failed in useEffect:', e);
      });
    }
  }, [localStream, localVideoRef.current]);

  // --- WebSocket Heartbeat ---
  useEffect(() => {
    let heartbeat;
    if (wsRef.current && wsRef.current.readyState === 1) {
      heartbeat = setInterval(() => {
        try {
          wsRef.current.send(JSON.stringify({ type: 'ping' }));
        } catch (e) {}
      }, 20000);
    }
    return () => clearInterval(heartbeat);
  }, [wsRef.current]);

  const handleServerIPSubmit = () => {
    if (serverIP.trim()) {
      localStorage.setItem('webrtc_server_ip', serverIP.trim());
      setShowServerConfig(false);
      initializeWebRTC(serverIP.trim());
    }
  };

  const initializeWebRTC = async (serverAddress) => {
    try {
      setLoading(true);
      
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      console.log('[WebRTC] Local stream obtained:', stream);
      console.log('[WebRTC] Local stream tracks:', stream.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
      
      setLocalStream(stream);
      setDebugInfo(prev => ({ ...prev, localStream: true }));
      
      // Ensure video element is properly set up
      if (localVideoRef.current) {
        console.log('[WebRTC] Setting local video srcObject');
        localVideoRef.current.srcObject = stream;
        // Force play to ensure video starts
        try {
          await localVideoRef.current.play();
          console.log('[WebRTC] Local video play successful');
        } catch (playError) {
          console.warn('[WebRTC] Local video play failed:', playError);
        }
      } else {
        console.warn('[WebRTC] Local video ref not available');
      }

      // Connect to signaling server
      await connectToSignalingServer(serverAddress);
      
      setLoading(false);
    } catch (err) {
      console.error('Error initializing WebRTC:', err);
      setError('Failed to access camera and microphone. Please check permissions.');
      setLoading(false);
    }
  };

  const connectToSignalingServer = (serverAddress) => {
    return new Promise((resolve, reject) => {
      const port = '8003';
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'wss:';
      const wsUrl = `${protocol}//${serverAddress}:${port}/ws/${userId}`;
      console.log('Connecting to WebSocket:', wsUrl);
      const ws = new WebSocket(wsUrl);
      ws.onopen = () => {
        console.log('Connected to signaling server');
        wsRef.current = ws;
        setDebugInfo(prev => ({ ...prev, wsConnected: true }));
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
        setError(`Failed to connect to server at ${serverAddress}:${port}. Please check the server IP address.`);
        reject(error);
      };
      ws.onclose = (event) => {
        console.warn('Disconnected from signaling server', event.code, event.reason);
        setIsConnected(false);
        setDebugInfo(prev => ({ ...prev, wsConnected: false }));
        if (event.code !== 1000) {
          setError('Connection to server lost. Please refresh the page.');
        }
      };
    });
  };

  // --- Handle signaling messages ---
  const handleSignalingMessage = async (message) => {
    console.log('Received signaling message:', message);
    
    switch (message.type) {
      case 'room_users':
        // Cancel any pending user_left removals for users who are still present
        if (Array.isArray(message.users)) {
          message.users.forEach(uid => {
            if (userLeftTimers.current[uid]) {
              clearTimeout(userLeftTimers.current[uid]);
              delete userLeftTimers.current[uid];
            }
          });
        }
        setParticipants(message.users);
        // Only initiate connection if you are the new joiner (i.e., message.users.length > 0)
        if (message.users.length > 0) {
          for (const remoteUserId of message.users) {
            if (remoteUserId !== userId && !peerConnectionsRef.current[remoteUserId]) {
              if (localStream) {
                console.log('Creating peer connection for:', remoteUserId, '(initiator)');
                await createPeerConnection(remoteUserId, true);
              } else {
                if (!pendingPeerConnectionsRef.current.some(e => e.remoteUserId === remoteUserId)) {
                  pendingPeerConnectionsRef.current.push({remoteUserId, initiator: true});
                }
              }
            }
          }
        }
        setIsConnected(true);
        break;

      case 'user_joined':
        console.log('User joined:', message.user_id);
        setParticipants(prev => {
          if (!prev.includes(message.user_id)) {
            return [...prev, message.user_id];
          }
          return prev;
        });
        // Do NOT create a peer connection here!
        break;

      case 'user_left':
        // Debounce removal: only remove if user doesn't rejoin within 2 seconds
        if (userLeftTimers.current[message.user_id]) {
          clearTimeout(userLeftTimers.current[message.user_id]);
        }
        userLeftTimers.current[message.user_id] = setTimeout(() => {
          setParticipants(prev => prev.filter(id => id !== message.user_id));
          setRemoteStreams(prev => {
            const newStreams = { ...prev };
            delete newStreams[message.user_id];
            return newStreams;
          });
          closePeerConnection(message.user_id);
          delete userLeftTimers.current[message.user_id];
        }, 2000);
        break;

      case 'offer': {
        const remoteUserId = message.user_id;
        // Always close and remove old connection before creating a new one
        if (peerConnectionsRef.current[remoteUserId]) {
          closePeerConnection(remoteUserId);
        }
        let peerConnection = await createPeerConnection(remoteUserId, false);
        // Polite peer logic
        const makingOffer = makingOfferRef.current[remoteUserId];
        const ignoreOffer = ignoreOfferRef.current[remoteUserId];
        const signalingState = peerConnection.signalingState;
        const offerCollision = makingOffer || signalingState !== 'stable';
        if (offerCollision) {
          // If collision, be polite: roll back and accept remote offer
          ignoreOfferRef.current[remoteUserId] = true;
          try {
            await peerConnection.setLocalDescription({ type: 'rollback' });
          } catch (e) {
            // ignore
          }
          ignoreOfferRef.current[remoteUserId] = false;
        }
        try {
          console.log(`[WebRTC] Received offer from: ${remoteUserId}`);
          console.log(`[WebRTC] Setting remote description (offer)`);
          await peerConnection.setRemoteDescription(new RTCSessionDescription(message.offer));
          // Apply any pending ICE candidates now that we have a remote description
          await applyPendingIceCandidates(remoteUserId);
          console.log(`[WebRTC] Creating answer`);
          const answer = await peerConnection.createAnswer();
          await peerConnection.setLocalDescription(answer);
          console.log(`[WebRTC] Sending answer to: ${remoteUserId}`);
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
              type: 'answer',
              answer: answer,
              target_user_id: remoteUserId
            }));
          }
        } catch (err) {
          console.error('Error handling offer from', remoteUserId, ':', err);
        }
        break;
      }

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
    // Always close and remove the old connection before creating a new one
    if (peerConnectionsRef.current[remoteUserId]) {
      closePeerConnection(remoteUserId);
    }
    // Define configuration before use
    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' },
        { urls: 'stun:stun4.l.google.com:19302' }
      ]
    };
    const peerConnection = new RTCPeerConnection(configuration);
    peerConnectionsRef.current[remoteUserId] = peerConnection;
    reconnectionAttemptsRef.current[remoteUserId] = 0; // Reset attempts on new connection
    makingOfferRef.current[remoteUserId] = false;
    ignoreOfferRef.current[remoteUserId] = false;

    // --- Always add local tracks before negotiation/offer ---
    if (localStream) {
      console.log(`[WebRTC] [FIX] Adding local tracks to peer connection for ${remoteUserId} (before negotiation)`);
      localStream.getTracks().forEach(track => {
        console.log(`[WebRTC] Adding ${track.kind} track to peer connection:`, track.id);
        const sender = peerConnection.addTrack(track, localStream);
        console.log(`[WebRTC] Track sender created:`, sender);
      });
    } else {
      // If localStream is not ready, set a flag (handled in useEffect below)
      console.log(`[WebRTC] [FIX] Local stream not ready for ${remoteUserId}, will add tracks when available.`);
    }

    // --- Robust logging for ICE and ontrack ---
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log(`[WebRTC] Sending ICE candidate to: ${remoteUserId}`);
        console.log(`[WebRTC] ICE candidate:`, event.candidate);
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'ice_candidate',
            candidate: event.candidate,
            target_user_id: remoteUserId
          }));
        }
      } else {
        console.log(`[WebRTC] ICE gathering complete for: ${remoteUserId}`);
      }
    };

    peerConnection.ontrack = (event) => {
      console.log('=== [DEBUG] ONTRACK EVENT FIRED ===', event);
      console.log('=== ONTRACK EVENT ===');
      console.log(`[WebRTC] Received remote track from: ${remoteUserId}`);
      console.log('Track kind:', event.track.kind, 'Track ID:', event.track.id);
      console.log('Track enabled:', event.track.enabled);
      console.log('Track muted:', event.track.muted);
      console.log('Remote streams:', event.streams);
      console.log('Stream count:', event.streams.length);
      
      if (event.streams && event.streams.length > 0) {
        const stream = event.streams[0];
        console.log(`[WebRTC] Setting remote stream for user: ${remoteUserId}`);
        console.log(`[WebRTC] Stream tracks:`, stream.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
        
        setRemoteStreams(prev => {
          console.log('[DEBUG] setRemoteStreams called for user:', remoteUserId, 'stream:', stream, 'prev:', prev);
          const newStreams = {
            ...prev,
            [remoteUserId]: stream
          };
          console.log(`[WebRTC] Updated remote streams:`, Object.keys(newStreams));
          return newStreams;
        });
        
        // Immediately try to set the video element if it exists
        const videoEl = remoteVideosRef.current[remoteUserId];
        if (videoEl) {
          console.log(`[WebRTC] Immediately setting video element for user: ${remoteUserId}`);
          videoEl.srcObject = stream;
          videoEl.play().catch(e => {
            console.error(`[WebRTC] Immediate video play failed for user ${remoteUserId}:`, e);
          });
        }
      } else {
        console.warn(`[WebRTC] No streams in ontrack event for user: ${remoteUserId}`);
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log('Connection state for', remoteUserId, ':', peerConnection.connectionState);
      if (
        (peerConnection.connectionState === 'disconnected' ||
          peerConnection.connectionState === 'failed') &&
        participants.includes(remoteUserId)
      ) {
        // Attempt to reconnect if not exceeded max attempts
        reconnectionAttemptsRef.current[remoteUserId] =
          (reconnectionAttemptsRef.current[remoteUserId] || 0) + 1;
        if (reconnectionAttemptsRef.current[remoteUserId] <= MAX_RECONNECTION_ATTEMPTS) {
          console.warn(
            `Peer connection to ${remoteUserId} lost. Attempting to reconnect (#${reconnectionAttemptsRef.current[remoteUserId]})`
          );
          // Clean up old connection
          closePeerConnection(remoteUserId);
          // Wait a moment before reconnecting
          setTimeout(() => {
            // Only reconnect if user is still in participants
            if (participants.includes(remoteUserId)) {
              createPeerConnection(remoteUserId, true); // Always re-initiate as initiator
            }
          }, 1000);
        } else {
          console.error(
            `Max reconnection attempts reached for ${remoteUserId}. Giving up.`
          );
        }
      }
      if (
        peerConnection.connectionState === 'disconnected' ||
        peerConnection.connectionState === 'failed' ||
        peerConnection.connectionState === 'closed'
      ) {
        console.warn('Peer connection closed for', remoteUserId);
      }
      
      setDebugInfo(prev => ({
        ...prev,
        connectionStates: {
          ...prev.connectionStates,
          [remoteUserId]: peerConnection.connectionState
        }
      }));
      
      // Apply pending ICE candidates when connection is ready
      if (peerConnection.remoteDescription) {
        applyPendingIceCandidates(remoteUserId);
      }
    };

    // Handle ICE connection state changes
    peerConnection.oniceconnectionstatechange = () => {
      console.log('ICE connection state for', remoteUserId, ':', peerConnection.iceConnectionState);
      
      // Apply pending ICE candidates when ICE connection is checking or connected
      if (peerConnection.iceConnectionState === 'checking' || 
          peerConnection.iceConnectionState === 'connected') {
        applyPendingIceCandidates(remoteUserId);
      }
    };

    // Apply any pending ICE candidates immediately
    await applyPendingIceCandidates(remoteUserId);

    // When negotiation is needed (e.g., after reconnect)
    peerConnection.onnegotiationneeded = async () => {
      try {
        makingOfferRef.current[remoteUserId] = true;
        console.log(`[WebRTC] onnegotiationneeded for ${remoteUserId}`);
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'offer',
            offer: offer,
            target_user_id: remoteUserId
          }));
        }
      } catch (err) {
        console.error('Error during negotiationneeded for', remoteUserId, ':', err);
      } finally {
        makingOfferRef.current[remoteUserId] = false;
      }
    };

    // Only send offer if initiator
    if (initiator) {
      try {
        console.log('Creating offer for:', remoteUserId);
        const offer = await peerConnection.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true
        });
        console.log('Offer created:', offer);
        await peerConnection.setLocalDescription(offer);
        
        console.log('Sending offer to:', remoteUserId);
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'offer',
            offer: offer,
            target_user_id: remoteUserId
          }));
        }
      } catch (err) {
        console.error('Error creating offer for', remoteUserId, ':', err);
      }
    }
    
    return peerConnection;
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
        
        // Apply any pending ICE candidates now that we have a remote description
        await applyPendingIceCandidates(message.user_id);
      } catch (err) {
        console.error('Error handling answer from', message.user_id, ':', err);
      }
    } else {
      console.warn('No peer connection found for answer from user:', message.user_id);
    }
  };

  const handleIceCandidate = async (message) => {
    console.log('Handling ICE candidate from:', message.user_id);
    let peerConnection = peerConnectionsRef.current[message.user_id];
    
    if (!peerConnection) {
      console.log('No peer connection for ICE candidate, creating one:', message.user_id);
      peerConnection = await createPeerConnection(message.user_id, false);
    }
    
    if (peerConnection) {
      try {
        // Check if we can add the ICE candidate immediately
        if (peerConnection.remoteDescription) {
          console.log('Adding ICE candidate immediately');
          await peerConnection.addIceCandidate(new RTCIceCandidate(message.candidate));
        } else {
          console.log('Remote description not set, storing ICE candidate for later');
          // Store ICE candidate for later use
          if (!pendingIceCandidatesRef.current[message.user_id]) {
            pendingIceCandidatesRef.current[message.user_id] = [];
          }
          pendingIceCandidatesRef.current[message.user_id].push(message.candidate);
        }
      } catch (err) {
        console.error('Error handling ICE candidate from', message.user_id, ':', err);
        // If adding the candidate fails, store it for later
        if (!pendingIceCandidatesRef.current[message.user_id]) {
          pendingIceCandidatesRef.current[message.user_id] = [];
        }
        pendingIceCandidatesRef.current[message.user_id].push(message.candidate);
      }
    } else {
      console.warn('No peer connection found for ICE candidate from user:', message.user_id, '- storing for later');
      // Store ICE candidate for later use
      if (!pendingIceCandidatesRef.current[message.user_id]) {
        pendingIceCandidatesRef.current[message.user_id] = [];
      }
      pendingIceCandidatesRef.current[message.user_id].push(message.candidate);
    }
  };

  const closePeerConnection = (remoteUserId) => {
    const peerConnection = peerConnectionsRef.current[remoteUserId];
    if (peerConnection) {
      peerConnection.close();
      delete peerConnectionsRef.current[remoteUserId];
    }
    
    // Clean up pending ICE candidates
    if (pendingIceCandidatesRef.current[remoteUserId]) {
      delete pendingIceCandidatesRef.current[remoteUserId];
    }
    
    if (reconnectionAttemptsRef.current[remoteUserId]) {
      delete reconnectionAttemptsRef.current[remoteUserId];
    }
    
    setRemoteStreams(prev => {
      const newStreams = { ...prev };
      delete newStreams[remoteUserId];
      return newStreams;
    });
  };

  const applyPendingIceCandidates = async (remoteUserId) => {
    const peerConnection = peerConnectionsRef.current[remoteUserId];
    const pendingCandidates = pendingIceCandidatesRef.current[remoteUserId];
    
    if (peerConnection && pendingCandidates && pendingCandidates.length > 0) {
      console.log('Applying', pendingCandidates.length, 'pending ICE candidates for:', remoteUserId);
      
      for (const candidate of pendingCandidates) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          console.log('Applied pending ICE candidate');
        } catch (err) {
          console.error('Error applying pending ICE candidate:', err);
        }
      }
      
      // Clear the pending candidates
      delete pendingIceCandidatesRef.current[remoteUserId];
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

  const endCall = async () => {
    cleanup();
    navigate('/company/jobs');
    // Send the full timeline to backend
    try {
      await sendEmotionTimeline(meetingId, emotionTimelineRef.current);
      console.log('Emotion timeline sent to backend');
    } catch (e) {
      console.error('Failed to send emotion timeline at end of call', e);
    }
  };

  const cleanup = () => {
    // Close all peer connections
    Object.values(peerConnectionsRef.current).forEach(pc => pc.close());
    peerConnectionsRef.current = {};

    // Clear pending ICE candidates
    pendingIceCandidatesRef.current = {};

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

  useEffect(() => {
    if (Object.keys(remoteStreams).length === 0) {
      console.warn('[WebRTC] remoteStreams cleared unexpectedly!');
    }
  }, [remoteStreams]);

  // --- Clean up all timers on unmount ---
  useEffect(() => {
    return () => {
      Object.values(userLeftTimers.current).forEach(clearTimeout);
    };
  }, []);

  // Handle component remounts and video element reinitialization
  useEffect(() => {
    // If we have a local stream but no video element, wait for the element to be available
    if (localStream && !localVideoRef.current) {
      const checkVideoElement = setInterval(() => {
        if (localVideoRef.current) {
          console.log('[WebRTC] Video element found after delay, setting up local video');
          localVideoRef.current.srcObject = localStream;
          localVideoRef.current.play().catch(e => 
            console.warn('[WebRTC] Delayed local video play failed:', e)
          );
          clearInterval(checkVideoElement);
        }
      }, 100);
      
      return () => clearInterval(checkVideoElement);
    }
  }, [localStream, localVideoRef.current]);

  // --- Add tracks to all existing peer connections after localStream is available ---
  useEffect(() => {
    if (localStream) {
      Object.entries(peerConnectionsRef.current).forEach(([remoteUserId, pc]) => {
        // Only add tracks if not already present
        if (pc.getSenders().length === 0) {
          console.log(`[WebRTC] [FIX] Adding local tracks to existing peer connection for ${remoteUserId} (after localStream ready)`);
          localStream.getTracks().forEach(track => {
            console.log(`[WebRTC] Adding ${track.kind} track to existing peer connection:`, track.id);
            const sender = pc.addTrack(track, localStream);
            console.log(`[WebRTC] Track sender created for existing connection:`, sender);
          });
          // Trigger negotiation if needed
          if (pc.onnegotiationneeded) {
            pc.onnegotiationneeded();
          }
        }
      });
    }
  }, [localStream]);

  // Frame capture for candidate
  useEffect(() => {
    if (role !== 'candidate') return;
    let intervalId;
    const captureAndSend = async () => {
      const video = localVideoRef.current;
      if (video && video.readyState >= 2) {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async (blob) => {
          if (blob) {
            try {
              // Call the new FastAPI /analyze endpoint
              const result = await analyzeEmotionFromImageWithMeetingId(meetingId, blob);
              // result.timeline is the full timeline array
              emotionTimelineRef.current = result.timeline;
              // Optionally, update state/UI here if you want to display the timeline
            } catch (err) {
              console.error('Emotion API error:', err);
            }
          }
        }, 'image/jpeg');
      }
    };
    intervalId = setInterval(captureAndSend, 1000);
    return () => clearInterval(intervalId);
  }, [role, localVideoRef, meetingId]);

  if (showServerConfig) {
    return (
      <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Server Configuration
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            For LAN connections, please enter the IP address of the computer running the WebRTC server.
          </Typography>
          <TextField
            fullWidth
            label="Server IP Address"
            value={serverIP}
            onChange={(e) => setServerIP(e.target.value)}
            placeholder="e.g., 192.168.1.100"
            sx={{ mb: 2 }}
          />
          <Button
            variant="contained"
            onClick={handleServerIPSubmit}
            disabled={!serverIP.trim()}
          >
            Connect
          </Button>
        </Paper>
      </Box>
    );
  }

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
        <Button 
          onClick={() => {
            setError(null);
            setShowServerConfig(true);
          }}
          sx={{ ml: 2 }}
        >
          Change Server
        </Button>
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
          Participants: {participants.length + 1} | Server: {serverIP}
        </Typography>
        <Button 
          size="small" 
          onClick={() => setShowServerConfig(true)}
          sx={{ mt: 1 }}
        >
          Change Server
        </Button>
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
                onLoadedMetadata={() => {
                  console.log('[WebRTC] Local video metadata loaded');
                  if (localVideoRef.current && localStream) {
                    console.log('[WebRTC] Local video dimensions:', localVideoRef.current.videoWidth, 'x', localVideoRef.current.videoHeight);
                  }
                }}
                onCanPlay={() => {
                  console.log('[WebRTC] Local video can play');
                }}
                onError={(e) => {
                  console.error('[WebRTC] Local video error:', e);
                }}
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
                      console.log('[DEBUG] Remote video JSX: el assigned for user:', userId, 'el:', el, 'stream:', stream);
                      // Set srcObject immediately
                      el.srcObject = stream;
                      
                      // Force play with retry logic
                      const playVideo = async () => {
                        try {
                          await el.play();
                          console.log('Video play successful for user:', userId);
                        } catch (playError) {
                          console.error('Video play failed for', userId, ':', playError);
                          // Retry after a delay
                          setTimeout(() => {
                            if (el.srcObject === stream) {
                              el.play().catch(retryError => 
                                console.error('Video play retry failed for', userId, ':', retryError)
                              );
                            }
                          }, 1000);
                        }
                      };
                      
                      playVideo();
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
          <Grid item xs={12}>
            <Typography variant="body2">
              Pending ICE Candidates: {Object.entries(pendingIceCandidatesRef.current).map(([userId, candidates]) => 
                `${userId}: ${candidates.length}`
              ).join(', ') || 'None'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Button onClick={() => {
        console.log('peerConnectionsRef', peerConnectionsRef.current);
        console.log('remoteStreams', remoteStreams);
        console.log('pendingIceCandidatesRef', pendingIceCandidatesRef.current);
        console.log('WebSocket readyState:', wsRef.current?.readyState);
      }}>Print State</Button>

      <Button onClick={() => {
        console.log('=== VIDEO DEBUG INFO ===');
        console.log('Local stream:', localStream);
        console.log('Local stream tracks:', localStream?.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
        console.log('Local video ref:', localVideoRef.current);
        console.log('Local video srcObject:', localVideoRef.current?.srcObject);
        console.log('Local video readyState:', localVideoRef.current?.readyState);
        console.log('Local video paused:', localVideoRef.current?.paused);
        console.log('Local video currentTime:', localVideoRef.current?.currentTime);
        
        console.log('Remote streams:', Object.keys(remoteStreams));
        Object.entries(remoteStreams).forEach(([userId, stream]) => {
          console.log(`Remote stream for ${userId}:`, stream);
          console.log(`Remote stream tracks for ${userId}:`, stream.getTracks().map(t => ({ kind: t.kind, id: t.id, enabled: t.enabled })));
          const videoEl = remoteVideosRef.current[userId];
          console.log(`Remote video element for ${userId}:`, videoEl);
          console.log(`Remote video srcObject for ${userId}:`, videoEl?.srcObject);
          console.log(`Remote video readyState for ${userId}:`, videoEl?.readyState);
        });
      }} sx={{ ml: 1 }}>Debug Video</Button>
    </Box>
  );
};

export default WebRTCVideoInterview;

