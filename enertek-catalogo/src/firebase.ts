import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBIDGJCV4vsuwVG6tQAuY0FHr16Dfd4NpY",
  authDomain: "wpfacturacion-38e46.firebaseapp.com",
  projectId: "wpfacturacion-38e46",
  storageBucket: "wpfacturacion-38e46.firebasestorage.app",
  messagingSenderId: "803832944029",
  appId: "1:803832944029:web:cd808e3d6717bee6b0cb74",
  measurementId: "G-4E6CWKTW4X",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Analytics solo funciona en el navegador y si es compatible
isSupported().then((ok) => {
  if (ok) getAnalytics(app);
});
