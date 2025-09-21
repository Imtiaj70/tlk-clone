import { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  limit,
  where
} from 'firebase/firestore';
import { db } from '../firebase';
import { Message } from '../types';

export const useChat = (roomId: string, userId: string, userName: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId) return;

    const q = query(
      collection(db, 'messages'),
      where('roomId', '==', roomId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Message[];
      setMessages(messagesData.reverse());
      setLoading(false);
    });

    return unsubscribe;
  }, [roomId]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !roomId || !userId) return;

    try {
      await addDoc(collection(db, 'messages'), {
        text: text.trim(),
        senderId: userId,
        senderName: userName,
        roomId,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  return {
    messages,
    loading,
    sendMessage,
  };
};
