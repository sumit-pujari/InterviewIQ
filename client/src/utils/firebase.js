import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "interviewiq-33eb9.firebaseapp.com",
  projectId: "interviewiq-33eb9",
  storageBucket: "interviewiq-33eb9.firebasestorage.app",
  messagingSenderId: "249092449769",
  appId: "1:249092449769:web:a97a3ddb7cb1ac4ae95778"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };