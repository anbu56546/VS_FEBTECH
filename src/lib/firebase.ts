import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBMlUXlOUkY8-cNy9bygn0Z3L4Ow-KugmE",
  authDomain: "vsf2025-94c0c.firebaseapp.com",
  projectId: "vsf2025-94c0c",
  storageBucket: "vsf2025-94c0c.firebasestorage.app",
  messagingSenderId: "753724387316",
  appId: "1:753724387316:web:a963130dced15c542a53a1",
  measurementId: "G-Z93FTPR1BM"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;