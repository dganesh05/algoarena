import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBPwyBv76m2GrjflGCaa_YnfnOGQCueEQg",
    authDomain: "algo-arena-1d70.firebaseapp.com",
    projectId: "algo-arena-1d70",
    storageBucket: "algo-arena-1d70.firebasestorage.app",
    messagingSenderId: "571837808278",
    appId: "1:571837808278:web:091a238592fcd5f43c8cb7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);