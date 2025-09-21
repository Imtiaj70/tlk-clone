import { useState, useEffect, useRef, useCallback } from 'react';
import { ref, onValue, set, off } from 'firebase/database';
import { rtdb } from '../firebase';
import { WebRTCSignaling } from '../types';

interface UseWebRTCProps {
  roomId: string;
  userId: string;
}

export const useWebRTC = ({ roomId, userId }: UseWebRTCProps) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const signalingRef = useRef<any>(null);

  // Initialize local media stream
  const initializeLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing media devices:', error);
    }
  }, []);

  // Create peer connection
  const createPeerConnection = useCallback((peerId: string) => {
    const peerConnection = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    // Add local stream to peer connection
    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
      });
    }

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams(prev => new Map(prev.set(peerId, remoteStream)));
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        const signalingData: WebRTCSignaling = {
          type: 'ice-candidate',
          from: userId,
          to: peerId,
          data: event.candidate,
          roomId,
        };
        set(ref(rtdb, `signaling/${roomId}/${userId}_${peerId}`), signalingData);
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      if (peerConnection.connectionState === 'connected') {
        setIsConnected(true);
      } else if (peerConnection.connectionState === 'disconnected') {
        setIsConnected(false);
      }
    };

    peerConnections.current.set(peerId, peerConnection);
    return peerConnection;
  }, [localStream, userId, roomId]);

  // Handle incoming signaling data
  const handleSignalingData = useCallback(async (data: WebRTCSignaling) => {
    if (data.from === userId) return;

    const peerId = data.from;
    let peerConnection = peerConnections.current.get(peerId);

    if (!peerConnection) {
      peerConnection = createPeerConnection(peerId);
    }

    switch (data.type) {
      case 'offer':
        await peerConnection.setRemoteDescription(data.data);
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        
        const answerData: WebRTCSignaling = {
          type: 'answer',
          from: userId,
          to: peerId,
          data: answer,
          roomId,
        };
        set(ref(rtdb, `signaling/${roomId}/${userId}_${peerId}`), answerData);
        break;

      case 'answer':
        await peerConnection.setRemoteDescription(data.data);
        break;

      case 'ice-candidate':
        await peerConnection.addIceCandidate(data.data);
        break;
    }
  }, [userId, roomId, createPeerConnection]);

  // Start call
  const startCall = useCallback(async (participantIds: string[]) => {
    if (!localStream) return;

    for (const participantId of participantIds) {
      if (participantId === userId) continue;

      const peerConnection = createPeerConnection(participantId);
      
      // Create offer
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      const offerData: WebRTCSignaling = {
        type: 'offer',
        from: userId,
        to: participantId,
        data: offer,
        roomId,
      };
      set(ref(rtdb, `signaling/${roomId}/${userId}_${participantId}`), offerData);
    }
  }, [localStream, userId, roomId, createPeerConnection]);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  }, [localStream]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  }, [localStream]);

  // End call
  const endCall = useCallback(() => {
    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }

    // Close peer connections
    peerConnections.current.forEach(peerConnection => {
      peerConnection.close();
    });
    peerConnections.current.clear();

    // Clear remote streams
    setRemoteStreams(new Map());
    setIsConnected(false);
  }, [localStream]);

  // Listen for signaling data
  useEffect(() => {
    if (!roomId || !userId) return;

    const signalingPath = `signaling/${roomId}`;
    signalingRef.current = ref(rtdb, signalingPath);

    onValue(signalingRef.current, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        Object.values(data).forEach((signalingData: any) => {
          if (signalingData.to === userId) {
            handleSignalingData(signalingData);
          }
        });
      }
    });

    return () => {
      if (signalingRef.current) {
        off(signalingRef.current);
      }
    };
  }, [roomId, userId, handleSignalingData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endCall();
    };
  }, [endCall]);

  return {
    localStream,
    remoteStreams,
    isAudioEnabled,
    isVideoEnabled,
    isConnected,
    localVideoRef,
    initializeLocalStream,
    startCall,
    toggleAudio,
    toggleVideo,
    endCall,
  };
};
