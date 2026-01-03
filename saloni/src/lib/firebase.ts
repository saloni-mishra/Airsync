import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import type { Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
// See the FIREBASE_SETUP_GUIDE.md for instructions on how to get this.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
  measurementId: import.meta.env.VITE_MEASUREMENT_ID,
};

// Validate Firebase Config
if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes("YOUR_")) {
  console.error(
    "❌ Firebase configuration is not set up. Please follow the FIREBASE_SETUP_GUIDE.md"
  );
}

// Initialize Firebase
let app;
let auth: Auth;
let db: Firestore;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  console.log("✅ Firebase initialized successfully");
} catch (error) {
  console.error("❌ Firebase initialization failed:", error);
  console.error(
    "Please ensure your Firebase configuration is correct. See FIREBASE_SETUP_GUIDE.md"
  );
  // Export empty objects to avoid undefined errors
  auth = {} as Auth;
  db = {} as Firestore;
}

export const isFirebaseInitialized = !!app;

export { auth, db };
