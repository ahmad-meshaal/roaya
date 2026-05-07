import { auth, db, storage } from '../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp, 
  orderBy, 
  limit,
  setDoc,
  increment
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

export const storageService = {
  async uploadFile(path: string, file: File | Blob) {
    const fileRef = ref(storage, path);
    await uploadBytes(fileRef, file);
    return getDownloadURL(fileRef);
  }
};

export const userService = {
  async getProfile(uid: string) {
    const path = `users/${uid}`;
    try {
      const docSnap = await getDoc(doc(db, 'users', uid));
      return docSnap.exists() ? docSnap.data() : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
    }
  },

  async createProfile(user: any) {
    const path = `users/${user.uid}`;
    try {
      const data = {
        uid: user.uid,
        displayName: user.displayName,
        photoURL: user.photoURL,
        email: user.email,
        bio: '',
        followersCount: 0,
        followingCount: 0,
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', user.uid), data);
      return data;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  async updateProfile(uid: string, data: any) {
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), data);
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  }
};

export const novelService = {
  async getPublishedNovels(limitCount = 10) {
    const path = 'novels';
    try {
      const q = query(
        collection(db, 'novels'), 
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
    }
  },

  async getNovel(id: string) {
    const path = `novels/${id}`;
    try {
      const docSnap = await getDoc(doc(db, 'novels', id));
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
    }
  },

  async getChapters(novelId: string) {
    const path = `novels/${novelId}/chapters`;
    try {
      const q = query(
        collection(db, 'novels', novelId, 'chapters'),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
    }
  },

  async createNovel(novelData: any) {
    const path = 'novels';
    try {
      const docRef = await addDoc(collection(db, 'novels'), {
        ...novelData,
        authorId: auth.currentUser?.uid,
        authorName: auth.currentUser?.displayName,
        views: 0,
        likes: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  async addChapter(novelId: string, chapterData: any) {
    const path = `novels/${novelId}/chapters`;
    try {
      const docRef = await addDoc(collection(db, 'novels', novelId, 'chapters'), {
        ...chapterData,
        novelId,
        createdAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  }
};
