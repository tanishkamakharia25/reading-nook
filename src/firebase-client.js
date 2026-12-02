import * as firebaseApp from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import * as firebaseFirestore from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { createFirebaseClient } from '../firebase-core.js';

const firebaseClientApi = createFirebaseClient({
  firebaseApp,
  firebaseAuth,
  firebaseFirestore,
  firebaseConfig,
});

if (typeof window !== 'undefined') {
  window.ReadingNookFirebase = firebaseClientApi;
}

export const {
  auth,
  db,
  initError,
  isReady,
  ensureUserProfile,
  updateUserProfile,
  updateYearlyGoal,
  updateCustomGenres,
  signInWithGoogle,
  signInWithGoogleRedirect,
  signOutGoogle,
  restoreAndValidateAuthSession,
  getPersistedAuthHint,
  clearPersistedAuthSession,
  subscribeAuth,
  subscribeUserBooks,
  createBook,
  createBooksBatch,
  updateBookStatus,
  updateBookRating,
  updateBookCover,
  updateBookDetails,
  removeBook,
  clearUserBooks,
  subscribeBookJournal,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
  subscribeBookLore,
  createLoreEntry,
  updateLoreEntry,
  deleteLoreEntry,
  subscribeBookMilestones,
  createMilestoneEntry,
  updateMilestoneEntry,
  deleteMilestoneEntry,
  subscribeUserQuotes,
  createQuote,
  createQuotesBatch,
  updateQuote,
  deleteQuote,
  subscribeUserActivity,
  logActivityDay,
  mergeActivityBatch,
} = firebaseClientApi;
