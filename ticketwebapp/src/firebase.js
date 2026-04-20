import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// TODO: Replace with your actual Firebase Project keys
const firebaseConfig = {
    apiKey: "AIzaSyB9MCmmkgwM8RPMGqdKkb_adQRxRiucAzM",
    authDomain: "dataventas-80b69.firebaseapp.com",
    projectId: "dataventas-80b69",
    storageBucket: "dataventas-80b69.firebasestorage.app",
    messagingSenderId: "65516979264",
    appId: "1:65516979264:web:75b975260a64b44bcccba5",
    measurementId: "G-EV1P007DH5"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
