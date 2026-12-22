import { initializeApp } from 'firebase/app';
import { getFirestore, collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID
});

export const db = getFirestore(app);

export function subscribeBoard(sprintId, onUpdate) {
  return onSnapshot(collection(db, 'sprints', sprintId, 'tasks'), (snap) => {
    onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function upsertTask(sprintId, task) {
  await setDoc(doc(db, 'sprints', sprintId, 'tasks', task.id), task, { merge: true });
}

export async function removeTask(sprintId, taskId) {
  await deleteDoc(doc(db, 'sprints', sprintId, 'tasks', taskId));
}
