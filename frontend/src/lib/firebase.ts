import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBxaP_rrfOxRox6fc7Kdwf46Eyf0tueNDE",
  authDomain: "vyro-805eb.firebaseapp.com",
  projectId: "vyro-805eb",
  storageBucket: "vyro-805eb.firebasestorage.app",
  messagingSenderId: "587733840497",
  appId: "1:587733840497:web:7cebc5abc0e70edd27e1d0",
  measurementId: "G-LJNG8P4BYL",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
