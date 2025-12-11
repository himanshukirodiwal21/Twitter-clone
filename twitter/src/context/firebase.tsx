import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBB92TMO2Ix8tX4yrTnWe93oRJzvF2YfoM",
  authDomain: "himanshu-twitter-clone.firebaseapp.com",
  projectId: "himanshu-twitter-clone",
  storageBucket: "himanshu-twitter-clone.firebasestorage.app",
  messagingSenderId: "621519134330",
  appId: "1:621519134330:web:21ebc2f56ca7a8c6a5e5c3",
};

const app = initializeApp(firebaseConfig);

// ✔️ CORRECT — create auth instance
export const auth = getAuth(app);

// ✔️ Export app normally
export default app;
