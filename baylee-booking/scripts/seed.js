import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const projectId = process.env.GCLOUD_PROJECT || "baylee-booking";

if (!process.env.FIREBASE_AUTH_EMULATOR_HOST || !process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error(
    "Refusing to seed outside the emulators. Run with `firebase emulators:exec --only auth,firestore \"npm run seed\"`.",
  );
}

initializeApp({ projectId });

const auth = getAuth();
const db = getFirestore();

const seedUsers = [
  {
    uid: "seed-admin",
    email: process.env.SEED_ADMIN_EMAIL || "admin@example.com",
    role: "admin",
  },
  {
    uid: "seed-customer",
    email: process.env.SEED_CUSTOMER_EMAIL || "customer@example.com",
    role: "customer",
  },
];

async function seedUser({ uid, email, role }) {
  try {
    await auth.updateUser(uid, { email, emailVerified: true });
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    await auth.createUser({ uid, email, emailVerified: true });
  }

  await db.collection("users").doc(uid).set(
    {
      email,
      role,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  console.log(`Seeded ${role}: ${email} (${uid})`);
}

try {
  await Promise.all(seedUsers.map(seedUser));
  console.log(`Seed data written to the ${projectId} Auth and Firestore emulators.`);
} catch (error) {
  console.error("Could not seed emulator users:", error.message);
  process.exitCode = 1;
}
