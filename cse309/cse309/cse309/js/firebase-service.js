window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyACnpvcJiWIpCSAhh4U-Ss6ToKbpouBKmQ",
  authDomain: "life-skill-6238b.firebaseapp.com",
  projectId: "life-skill-6238b",
  storageBucket: "life-skill-6238b.firebasestorage.app",
  messagingSenderId: "974191637483",
  appId: "1:974191637483:web:7c2244f737a4b1f4d09fae"
};

window.FirebaseBackend = (() => {
  let app = null;
  let auth = null;
  let db = null;
  let ready = false;

  function isConfigured() {
    const cfg = window.FIREBASE_CONFIG;
    return Boolean(
      cfg &&
      cfg.apiKey &&
      cfg.apiKey !== "YOUR_API_KEY" &&
      cfg.projectId &&
      cfg.projectId !== "YOUR_PROJECT_ID" &&
      typeof window.firebase !== "undefined"
    );
  }

  function init() {
    if (ready) return true;
    if (!isConfigured()) return false;
    try {
      app = window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(window.FIREBASE_CONFIG);
      auth = window.firebase.auth();
      db = window.firebase.firestore();
      ready = true;
      return true;
    } catch (err) {
      console.error("Firebase init failed:", err);
      return false;
    }
  }

  async function signUp(name, email, password) {
    if (!init()) throw new Error("Firebase not configured");
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    const uid = cred.user.uid;
    if (cred.user && name) {
      cred.user.updateProfile({ displayName: name }).catch(() => {});
    }
    const profile = {
      uid: uid,
      name: name,
      email: email.toLowerCase(),
      role: email.toLowerCase() === "admin@example.com" ? "Administrator" : "Learner",
      institution: "Student Institution",
      language: "English",
      progress: 0,
      lessonsDone: 0,
      lessonsTotal: 21,
      averageScore: 0,
      tasksDone: 0,
      createdAt: new Date().toISOString()
    };
    db.collection("users").doc(uid).set(profile, { merge: true }).catch(() => {});
    return profile;
  }

  async function logIn(email, password) {
    if (!init()) throw new Error("Firebase not configured");
    const cred = await auth.signInWithEmailAndPassword(email, password);
    const uid = cred.user.uid;
    const fallbackProfile = {
      uid,
      name: cred.user.displayName || email.split("@")[0],
      email: email.toLowerCase(),
      role: email.toLowerCase() === "admin@example.com" ? "Administrator" : "Learner",
      institution: "Student Institution",
      language: "English",
      progress: 0,
      lessonsDone: 0,
      lessonsTotal: 21,
      averageScore: 0,
      tasksDone: 0
    };
    try {
      const doc = await Promise.race([
        db.collection("users").doc(uid).get(),
        new Promise((resolve) => setTimeout(() => resolve(null), 2500))
      ]);
      if (doc && doc.exists) {
        return { uid, ...doc.data() };
      }
    } catch (e) {}
    db.collection("users").doc(uid).set(fallbackProfile, { merge: true }).catch(() => {});
    return fallbackProfile;
  }

  async function logOut() {
    if (!init()) return;
    await auth.signOut();
  }

  async function saveUserData(uid, data) {
    if (!uid || !init()) return;
    try {
      await db.collection("users").doc(uid).set(data, { merge: true });
    } catch (err) {
      console.error("Firestore saveUserData error:", err);
    }
  }

  async function loadUserData(uid) {
    if (!uid || !init()) return null;
    try {
      const doc = await db.collection("users").doc(uid).get();
      return doc.exists ? { uid, ...doc.data() } : null;
    } catch (err) {
      console.error("Firestore loadUserData error:", err);
      return null;
    }
  }

  async function fetchAllStudents() {
    if (!init()) return null;
    try {
      const snap = await db.collection("users").get();
      const list = [];
      snap.forEach((doc) => {
        list.push({ uid: doc.id, ...doc.data() });
      });
      return list;
    } catch (err) {
      console.error("Firestore fetchAllStudents error:", err);
      return null;
    }
  }

  async function deleteUserDoc(uid) {
    if (!uid || !init()) return;
    try {
      await db.collection("users").doc(uid).delete();
    } catch (err) {
      console.error("Firestore deleteUserDoc error:", err);
    }
  }

  return {
    isConfigured,
    init,
    signUp,
    logIn,
    logOut,
    saveUserData,
    loadUserData,
    fetchAllStudents,
    deleteUserDoc
  };
})();
