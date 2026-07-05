import { collection, addDoc, doc, updateDoc, getDocs, query, where, Timestamp } from '@firebase/firestore';
import { db } from '@/lib/firebase';
import { PageFormData } from '@/types';

const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

export const ADMIN_EMAIL = 'admin@pchrewards.com';
export const ADMIN_PASSWORD = 'PCHR@2026!';
const SEED_SLUG = 'PzK8wNqX7LmR';

interface SeedResult {
  email: string;
  password: string;
  pageId: string;
  pageSlug: string;
  trackingUrl: string;
}

/** Create the admin user in Firebase Auth via REST API */
export async function createAdminUser(): Promise<{ email: string; password: string }> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        returnSecureToken: true,
      }),
    }
  );

  const authData = await res.json();
  if (authData.error) {
    if (authData.error.message === 'EMAIL_EXISTS') {
      return { email: ADMIN_EMAIL, password: ADMIN_PASSWORD };
    }
    throw new Error(`Auth error: ${authData.error.message}`);
  }
  return { email: ADMIN_EMAIL, password: ADMIN_PASSWORD };
}

/** Get the seed data payload */
function getSeedPageData() {
  return {
    logo: '',
    logoDark: '',
    showSocialProof: true,
    title: 'Prize Award Disbursement',
    progress: 73,
    transactionDetails:
      'Recipient: Pamela K. Bohlman / ARLO L PERSEKE\n' +
      'Address: 650 250th Ave SW Appleton, MN 56208\n' +
      'Award Amount: $8,500,000.00',
    status: 'Pending' as const,
    description:
      'Your prize award has been newly updated and assigned for secure handling. ' +
      'Regional Financial Officer Mr. Sims is currently reviewing your documentation. ' +
      'Please contact the designated officer to complete the verification process ' +
      'and proceed with the disbursement of your funds.',
    contacts: [
      { title: 'Regional Financial Officer', value: 'Mr. Sims' },
      { title: 'Email', value: 'finance@pchrewards.site' },
      { title: 'Phone', value: '+1 320-555-0192' },
    ],
    footerText: '© 2026 International Prize Commission. All rights reserved.',
    slug: SEED_SLUG,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    views: 0,
  };
}

export async function seedAll(): Promise<SeedResult> {
  const { email, password } = await createAdminUser();

  // Check if page with this slug already exists
  let pageId: string;

  try {
    const q = query(collection(db, 'pages'), where('slug', '==', SEED_SLUG));
    const snap = await getDocs(q);
    if (!snap.empty) {
      // Update existing page
      const existing = snap.docs[0];
      pageId = existing.id;
      await updateDoc(doc(db, 'pages', pageId), getSeedPageData() as any);
    } else {
      // Create new page
      const docRef = await addDoc(collection(db, 'pages'), getSeedPageData() as any);
      pageId = docRef.id;
    }
  } catch (err: any) {
    // If index missing (first doc ever), try addDoc directly
    if (err.code === 'FAILED_PRECONDITION' || err.message?.includes('index')) {
      const docRef = await addDoc(collection(db, 'pages'), getSeedPageData() as any);
      pageId = docRef.id;
    } else {
      throw err;
    }
  }

  return {
    email,
    password,
    pageId,
    pageSlug: SEED_SLUG,
    trackingUrl: `${window.location.origin}/t/${SEED_SLUG}`,
  };
}
