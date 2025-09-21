import { useEffect } from 'react';
import { ref, set, onDisconnect } from 'firebase/database';
import { rtdb } from '../firebase';

interface UseOnlineStatusProps {
  userId: string;
  roomId?: string;
}

export const useOnlineStatus = ({ userId, roomId }: UseOnlineStatusProps) => {
  useEffect(() => {
    if (!userId) return;

    // Set user as online
    const userStatusRef = ref(rtdb, `status/${userId}`);
    set(userStatusRef, {
      online: true,
      lastSeen: Date.now(),
    });

    // Set up disconnect handler
    onDisconnect(userStatusRef).set({
      online: false,
      lastSeen: Date.now(),
    });

    // If in a room, also set room-specific status
    if (roomId) {
      const roomStatusRef = ref(rtdb, `roomStatus/${roomId}/${userId}`);
      set(roomStatusRef, {
        online: true,
        lastSeen: Date.now(),
      });

      onDisconnect(roomStatusRef).set({
        online: false,
        lastSeen: Date.now(),
      });
    }

    // Cleanup function
    return () => {
      if (roomId) {
        set(ref(rtdb, `roomStatus/${roomId}/${userId}`), {
          online: false,
          lastSeen: Date.now(),
        });
      }
    };
  }, [userId, roomId]);
};

