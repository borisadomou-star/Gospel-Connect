
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmvAwJbStRcikunA7R8ZX5_kEuFR-7wF0",
  authDomain: "gospel-connect-6a553.firebaseapp.com",
  projectId: "gospel-connect-6a553",
  storageBucket: "gospel-connect-6a553.firebasestorage.app",
  messagingSenderId: "53671722851",
  appId: "1:53671722851:web:c3cdbb75956608ad955d56"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
