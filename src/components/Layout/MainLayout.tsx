import React, { useState } from 'react';
import { Room } from '../../types';
import Header from './Header';
import RoomList from '../Rooms/RoomList';
import ChatWindow from '../Chat/ChatWindow';
import VideoCallWindow from '../VideoCall/VideoCallWindow';
import { useAuth } from '../../contexts/AuthContext';

const MainLayout: React.FC = () => {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const { currentUser } = useAuth();

  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room);
    setIsVideoCallActive(false);
  };

  const handleStartVideoCall = () => {
    if (selectedRoom) {
      setIsVideoCallActive(true);
    }
  };

  const handleEndVideoCall = () => {
    setIsVideoCallActive(false);
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header 
        onStartVideoCall={handleStartVideoCall}
        isVideoCallActive={isVideoCallActive}
      />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <RoomList
            currentUserId={currentUser.uid}
            onRoomSelect={handleRoomSelect}
            selectedRoomId={selectedRoom?.id}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <ChatWindow room={selectedRoom} />
        </div>
      </div>

      {/* Video Call Overlay */}
      {isVideoCallActive && (
        <VideoCallWindow
          room={selectedRoom}
          isVideoCallActive={isVideoCallActive}
          onEndCall={handleEndVideoCall}
        />
      )}
    </div>
  );
};

export default MainLayout;

