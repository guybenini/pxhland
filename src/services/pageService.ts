import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  DocumentData,
} from '@firebase/firestore';
import { db } from '@/lib/firebase';
import { PageData, PageFormData } from '@/types';

const COLLECTION = 'pages';

function generateSlug(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let slug = '';
  for (let i = 0; i < 12; i++) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return slug;
}

async function isSlugUnique(slug: string): Promise<boolean> {
  try {
    const q = query(collection(db, COLLECTION), where('slug', '==', slug));
    const snapshot = await getDocs(q);
    return snapshot.empty;
  } catch {
    // No index yet (first document) → assume slug is unique
    return true;
  }
}

async function generateUniqueSlug(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const slug = generateSlug();
    if (await isSlugUnique(slug)) return slug;
  }
  return `${generateSlug()}${Date.now()}`.slice(0, 12);
}

export const createPage = async (data: PageFormData): Promise<string> => {
  const slug = await generateUniqueSlug();
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    slug,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    views: 0,
  });
  return docRef.id;
};

export const updatePage = async (id: string, data: Partial<PageFormData>) => {
  const docRef = doc(db, COLLECTION, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
};

export const deletePage = async (id: string) => {
  await deleteDoc(doc(db, COLLECTION, id));
};

export const getPageById = async (id: string): Promise<PageData | null> => {
  const docRef = doc(db, COLLECTION, id);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as PageData;
};

export const getPageBySlug = async (slug: string): Promise<PageData | null> => {
  const q = query(collection(db, COLLECTION), where('slug', '==', slug));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  return { id: d.id, ...d.data() } as PageData;
};

export const getAllPages = async (): Promise<PageData[]> => {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(
    (d) => ({ id: d.id, ...d.data() } as PageData)
  );
};

export const duplicatePage = async (id: string): Promise<string> => {
  const original = await getPageById(id);
  if (!original) throw new Error('Page not found');
  const { logo, logoDark, title, progress, transactionDetails, status, description, contacts, footerText, showSocialProof } = original;
  return createPage({ logo, logoDark, title, progress, transactionDetails, status, description, contacts, footerText, showSocialProof: showSocialProof ?? true });
};

export const incrementPageViews = async (id: string) => {
  const docRef = doc(db, COLLECTION, id);
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    const currentViews = (snap.data().views || 0) + 1;
    await updateDoc(docRef, { views: currentViews, lastViewed: Timestamp.now() });
  }
};
