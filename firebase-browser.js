import * as firebaseApp from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import * as firebaseAuth from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import * as firebaseFirestore from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { createFirebaseClient } from './firebase-core.js?v=20261130f';

async function initBrowserFirebase() {
  if (typeof window !== 'undefined' && window.ReadingNookFirebase?.signInWithGoogle) {
    return window.ReadingNookFirebase;
  }

  const configUrl = new URL('./firebase-applet-config.json', import.meta.url);
  const res = await fetch(configUrl, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error('Could not load firebase-applet-config.json.');
  }
  const firebaseConfig = await res.json();
  const api = createFirebaseClient({
    firebaseApp,
    firebaseAuth,
    firebaseFirestore,
    firebaseConfig,
  });

  if (typeof window !== 'undefined') {
    window.ReadingNookFirebase = api;
  }
  return api;
}

export const ready = initBrowserFirebase();
