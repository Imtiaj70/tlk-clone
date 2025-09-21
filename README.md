# Chat App with Firebase & WebRTC

A modern real-time chat application built with React, TypeScript, Firebase, and WebRTC. Features include text chat, video/audio calling, room management, and real-time features like typing indicators.

## Features

- 🔐 **Authentication**: Email/password and Google Sign-in
- 💬 **Real-time Chat**: Text messaging with Firestore
- 🎥 **Video/Audio Calls**: WebRTC peer-to-peer communication
- 🏠 **Room Management**: Create and join public/private rooms
- 👥 **User Management**: Online status and participant tracking
- ⌨️ **Typing Indicators**: Real-time typing status
- 📱 **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- 🔒 **Room Capacity**: Configurable participant limits

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Authentication, Firestore, Realtime Database)
- **Video/Audio**: WebRTC
- **State Management**: React Context API

## Prerequisites

- Node.js 16+ and npm
- Firebase project with Authentication, Firestore, and Realtime Database enabled

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Firebase Configuration

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable the following services:
   - Authentication (Email/Password and Google providers)
   - Firestore Database
   - Realtime Database
3. Get your Firebase configuration from Project Settings
4. Replace the placeholder values in `src/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com/"
};
```

### 3. Firestore Security Rules

Set up the following Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Rooms collection
    match /rooms/{roomId} {
      allow read: if true; // Public rooms are readable by all
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (request.auth.uid in resource.data.participants || 
         request.auth.uid == resource.data.createdBy);
    }
    
    // Messages collection
    match /messages/{messageId} {
      allow read, create: if request.auth != null && 
        request.auth.uid in get(/databases/$(database)/documents/rooms/$(resource.data.roomId)).data.participants;
    }
  }
}
```

### 4. Realtime Database Rules

Set up the following Realtime Database rules:

```json
{
  "rules": {
    "signaling": {
      "$roomId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    },
    "typing": {
      "$roomId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    },
    "status": {
      "$userId": {
        ".read": "auth != null",
        ".write": "$userId == auth.uid"
      }
    },
    "roomStatus": {
      "$roomId": {
        "$userId": {
          ".read": "auth != null",
          ".write": "$userId == auth.uid"
        }
      }
    }
  }
}
```

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. **Sign Up/Login**: Create an account or sign in with Google
2. **Create/Join Rooms**: Create new chat rooms or join existing ones
3. **Text Chat**: Send messages in real-time
4. **Video Calls**: Click "Start Video Call" to enable video/audio calling
5. **Room Management**: Set room capacity limits and privacy settings

## Project Structure

```
src/
├── components/
│   ├── Auth/           # Authentication components
│   ├── Chat/           # Chat interface components
│   ├── Layout/         # Layout components
│   ├── Rooms/          # Room management components
│   └── VideoCall/      # Video calling components
├── contexts/           # React contexts
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── firebase.ts         # Firebase configuration
```

## Key Features Explained

### Real-time Messaging
- Uses Firestore for message storage
- Real-time updates with `onSnapshot`
- Automatic message ordering and pagination

### WebRTC Video Calling
- Peer-to-peer video/audio streaming
- Firebase Realtime Database for signaling
- Support for multiple participants
- Audio/video toggle controls

### Room Management
- Public and private room support
- Participant capacity limits
- Real-time participant tracking
- Room creation and joining

### Typing Indicators
- Real-time typing status using Realtime Database
- Automatic timeout for typing status
- Visual indicators with animations

## Troubleshooting

### Common Issues

1. **Firebase Configuration**: Ensure all Firebase services are enabled and configuration is correct
2. **WebRTC Issues**: Check browser permissions for camera/microphone access
3. **CORS Issues**: Ensure Firebase project is configured for your domain
4. **Security Rules**: Verify Firestore and Realtime Database rules are properly set

### Browser Compatibility

- Chrome/Chromium: Full support
- Firefox: Full support
- Safari: Full support (may require HTTPS for WebRTC)
- Edge: Full support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

