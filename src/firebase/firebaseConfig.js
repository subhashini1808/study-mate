// src/firebase/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDtW0yOYjpkqCxVQS1XplfyBSsKKEEtEAE",
  authDomain: "study-mate-e170c.firebaseapp.com",
  projectId: "study-mate-e170c",
  storageBucket: "study-mate-e170c.firebasestorage.app",
  messagingSenderId: "246388967530",
  appId: "1:246388967530:web:8b020aa88c961b9f7f2213",
  measurementId: "G-3SY89D791M"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);   // 👈 THIS IS YOUR BACKEND
