import { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  where, 
  doc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase';
import { Room } from '../types';

export const useRooms = (userId: string) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'rooms'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Room[];
      setRooms(roomsData);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const createRoom = async (name: string, isPublic: boolean = true, maxParticipants: number = 10) => {
    try {
      const roomData = {
        name,
        isPublic,
        createdBy: userId,
        createdAt: serverTimestamp(),
        maxParticipants,
        participants: [userId],
      };

      const docRef = await addDoc(collection(db, 'rooms'), roomData);
      return docRef.id;
    } catch (error) {
      console.error('Error creating room:', error);
      throw error;
    }
  };

  const joinRoom = async (roomId: string) => {
    try {
      const roomRef = doc(db, 'rooms', roomId);
      await updateDoc(roomRef, {
        participants: arrayUnion(userId)
      });
    } catch (error) {
      console.error('Error joining room:', error);
      throw error;
    }
  };

  const leaveRoom = async (roomId: string) => {
    try {
      const roomRef = doc(db, 'rooms', roomId);
      await updateDoc(roomRef, {
        participants: arrayRemove(userId)
      });
    } catch (error) {
      console.error('Error leaving room:', error);
      throw error;
    }
  };

  return {
    rooms,
    loading,
    createRoom,
    joinRoom,
    leaveRoom,
  };
};

