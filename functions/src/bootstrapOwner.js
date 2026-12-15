/**
 * Secure One-Time Initial Owner Provisioning Script
 *
 * Usage (run locally by an authorized administrator; never commit service account keys):
 *   set GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\service-account.json
 *   node functions/src/bootstrapOwner.js owner@wejag.com "Founder Name"
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

const email = process.argv[2];
const displayName = process.argv[3] || 'WeJAG Owner';

if (!email) {
  console.error('Usage: node functions/src/bootstrapOwner.js <owner-email> [display-name]');
  process.exit(1);
}

initializeApp({ credential: applicationDefault() });

const auth = getAuth();
const db = getFirestore();

async function main() {
  const existingOwners = await db
    .collection('teamMembers')
    .where('role', '==', 'owner')
    .limit(1)
    .get();

  if (!existingOwners.empty) {
    console.error(
      'An Owner account already exists in teamMembers. Aborting to prevent overwriting an existing Owner.'
    );
    process.exit(1);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await auth.getUserByEmail(normalizedEmail);

  if (user.customClaims?.role === 'owner') {
    console.error(`User ${normalizedEmail} already has the owner claim. Aborting.`);
    process.exit(1);
  }

  await auth.setCustomUserClaims(user.uid, { role: 'owner' });
  await db.collection('teamMembers').doc(user.uid).set(
    {
      uid: user.uid,
      email: normalizedEmail,
      name: displayName,
      role: 'owner',
      status: 'active',
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`Owner role claim provisioned for ${normalizedEmail} (UID: ${user.uid}).`);
}

main().catch((err) => {
  console.error('Failed to provision owner:', err.message);
  process.exit(1);
});
