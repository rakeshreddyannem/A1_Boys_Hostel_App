import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBNA253WeqvXRoC5XeMxzSeH28EzYiNhKQ",
  authDomain: "a1-bosys-hostel-app.firebaseapp.com",
  projectId: "a1-bosys-hostel-app",
  storageBucket: "a1-bosys-hostel-app.firebasestorage.app",
  messagingSenderId: "807529398043",
  appId: "1:807529398043:web:b0d4f4513b53a4ae161dbe",
  measurementId: "G-HN715BSR7S"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
