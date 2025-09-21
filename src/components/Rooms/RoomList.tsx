import React, { useState } from 'react';
import { Room } from '../../types';
import { useRooms } from '../../hooks/useRooms';
import CreateRoomModal from './CreateRoomModal';

interface RoomListProps {
  currentUserId: string;
  onRoomSelect: (room: Room) => void;
  selectedRoomId?: string;
}

const RoomList: React.FC<RoomListProps> = ({ currentUserId, onRoomSelect, selectedRoomId }) => {
  const { rooms, loading, createRoom, joinRoom } = useRooms(currentUserId);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleJoinRoom = async (room: Room) => {
    try {
      await joinRoom(room.id);
      onRoomSelect(room);
    } catch (error) {
      console.error('Failed to join room:', error);
    }
  };

  const handleCreateRoom = async (name: string, isPublic: boolean, maxParticipants: number) => {
    try {
      const roomId = await createRoom(name, isPublic, maxParticipants);
      const newRoom = {
        id: roomId,
        name,
        isPublic,
        createdBy: currentUserId,
        createdAt: new Date(),
        maxParticipants,
        participants: [currentUserId],
      };
      onRoomSelect(newRoom);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Chat Rooms</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-3 py-1 bg-primary-600 text-white text-sm rounded-md hover:bg-primary-700 transition-colors"
          >
            + New Room
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {rooms.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <p>No rooms available</p>
            <p className="text-sm">Create a new room to get started!</p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {rooms.map((room) => (
              <div
                key={room.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedRoomId === room.id
                    ? 'bg-primary-100 border-2 border-primary-500'
                    : 'bg-white border border-gray-200 hover:bg-gray-50'
                }`}
                onClick={() => handleJoinRoom(room)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {room.name}
                    </h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {room.participants.length}/{room.maxParticipants || 10} participants
                      </span>
                      {!room.isPublic && (
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">
                          Private
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-gray-500">
                      {room.participants.length}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateRoomModal
          onClose={() => setShowCreateModal(false)}
          onCreateRoom={handleCreateRoom}
        />
      )}
    </div>
  );
};

export default RoomList;

