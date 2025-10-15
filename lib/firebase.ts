// Firebase configuration and initialization
import { initializeApp, getApps, getApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyDwC8Z_DNuU4sMUC0XOOz4Va6Jsb6OREyw",
  authDomain: "studentcontrol-2df34.firebaseapp.com",
  projectId: "studentcontrol-2df34",
  storageBucket: "studentcontrol-2df34.firebasestorage.app",
  messagingSenderId: "477149361475",
  appId: "1:477149361475:web:8db13cd92cfea07ccd6bf6",
}

// Initialize Firebase (singleton pattern)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
export const auth = getAuth(app)
export const db = getFirestore(app)
