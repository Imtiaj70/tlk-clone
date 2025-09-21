export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface Room {
  id: string;
  name: string;
  isPublic: boolean;
  createdBy: string;
  createdAt: Date;
  maxParticipants?: number;
  participants: string[];
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  createdAt: Date;
  roomId: string;
}

export interface Participant {
  uid: string;
  name: string;
  isOnline: boolean;
  isTyping: boolean;
  audioEnabled: boolean;
  videoEnabled: boolean;
}

export interface WebRTCSignaling {
  type: 'offer' | 'answer' | 'ice-candidate';
  from: string;
  to: string;
  data: any;
  roomId: string;
}

export interface RoomParticipant {
  uid: string;
  name: string;
  joinedAt: Date;
  isOnline: boolean;
  isTyping: boolean;
  audioEnabled: boolean;
  videoEnabled: boolean;
}

