import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// import { getAnalytics } from "firebase/analytics"; // Uncomment if you actually need analytics

const firebaseConfig = {
  apiKey: "AIzaSyC5EnJp-ZhwikAO-v_msp8y6cWe_UxmP0g",
  authDomain: "aura-9a79e.firebaseapp.com",
  projectId: "aura-9a79e",git
  storageBucket: "aura-9a79e.firebasestorage.app",
  messagingSenderId: "997022297852",
  appId: "1:997022297852:web:51db98d49799fe096af179",
  measurementId: "G-7BBVBMBKNX"
};

// 1. Initialize Firebase
const app = initializeApp(firebaseConfig);

// 2. Initialize Auth
const auth = getAuth(app);

// 3. Initialize Google Provider
const provider = new GoogleAuthProvider();

// 4. (Optional) Initialize Analytics if you need it
// const analytics = getAnalytics(app);

export { auth, provider };