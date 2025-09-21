import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

// Firebase configuration - Replace with your own project credentials
const firebaseConfig = {
    apiKey: "AIzaSyCWiLiwY3g4Zz8VAbbfafffPR4oM7ZKT3Y",
    authDomain: "free4talk-clone-26bfa.firebaseapp.com",
    projectId: "free4talk-clone-26bfa",
    storageBucket: "free4talk-clone-26bfa.appspot.com",
    messagingSenderId: "508572073280",
    appId: "1:508572073280:web:f88e998bea5dd181cdcea5", // <-- comma added
    // databaseURL: "https://free4talk-clone-26bfa-default-rtdb.firebaseio.com/"
  };
  


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
