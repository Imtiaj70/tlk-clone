import { useState, useEffect, useRef } from 'react';
import { ref, set, onValue, off } from 'firebase/database';
import { rtdb } from '../firebase';

interface UseTypingIndicatorProps {
  roomId: string;
  userId: string;
  userName: string;
}

export const useTypingIndicator = ({ roomId, userId, userName }: UseTypingIndicatorProps) => {
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const typingRef = useRef<any>(null);

  useEffect(() => {
    if (!roomId || !userId) return;

    const typingPath = `typing/${roomId}`;
    typingRef.current = ref(rtdb, typingPath);

    onValue(typingRef.current, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const users = Object.keys(data).filter(uid => uid !== userId);
        setTypingUsers(users);
      } else {
        setTypingUsers([]);
      }
    });

    return () => {
      if (typingRef.current) {
        off(typingRef.current);
      }
    };
  }, [roomId, userId]);

  const startTyping = () => {
    if (!roomId || !userId) return;

    // Set typing status
    set(ref(rtdb, `typing/${roomId}/${userId}`), {
      name: userName,
      timestamp: Date.now(),
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 3000);
  };

  const stopTyping = () => {
    if (!roomId || !userId) return;

    set(ref(rtdb, `typing/${roomId}/${userId}`), null);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      stopTyping();
    };
  }, []);

  return {
    typingUsers,
    startTyping,
    stopTyping,
  };
};

