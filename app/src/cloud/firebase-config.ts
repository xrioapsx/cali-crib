// Firebase web app config (Firebase console → Project settings → Your apps → Web app).
// These values are designed to be public; access is protected by Firestore security rules
// (see /firestore.rules), which only let each signed-in user read and write their own document.
// The app is served by Firebase Hosting (cali-crib.web.app and cali-crib.firebaseapp.com), which also serves the
// sign-in helper at /__/auth/. Using the page's own host as authDomain keeps the redirect sign-in same-site,
// so it still works in browsers that partition storage (Safari, iPhone home-screen apps, newer Chrome).
const HOSTED = ['cali-crib.web.app', 'cali-crib.firebaseapp.com'];
const host = typeof location !== 'undefined' ? location.hostname : '';

export const firebaseConfig = {
  apiKey: 'AIzaSyBnN8XjxGHpGAPN9KkuZ_w0YXXJoo3ijrM',
  authDomain: HOSTED.includes(host) ? host : 'cali-crib.firebaseapp.com',
  projectId: 'cali-crib',
  storageBucket: 'cali-crib.firebasestorage.app',
  messagingSenderId: '745607845893',
  appId: '1:745607845893:web:55364cca4e58ea1281646c',
};

export const firebaseConfigured = !!firebaseConfig.apiKey && !!firebaseConfig.projectId;
