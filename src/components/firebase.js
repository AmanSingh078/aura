// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA2SR3tQai6S-3D9f2uZWbk4j89Cf201kc",
  authDomain: "aura-6b04d.firebaseapp.com",
  databaseURL: "https://aura-6b04d-default-rtdb.firebaseio.com",
  projectId: "aura-6b04d",
  storageBucket: "aura-6b04d.firebasestorage.app",
  messagingSenderId: "271012255355",
  appId: "1:271012255355:web:8b0fb72293c25efe2a34de",
  measurementId: "G-K8EJ2L039X"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore
const db = getFirestore(app);

export { app, db };