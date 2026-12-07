import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

initializeApp({ projectId: "baylee-booking" }); // use your real project ID

const auth = getAuth();
const db = getFirestore();

// 1. create the Auth user with a fixed uid
// 2. write users/{uid} with email and role
// 3. repeat for the test customer
