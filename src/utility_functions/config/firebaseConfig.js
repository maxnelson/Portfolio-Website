import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "#root/src/utility_functions/config/firebaseWebConfig.js";

export const firebase_app = initializeApp(firebaseConfig);
export const firestore_database = getFirestore(firebase_app);
