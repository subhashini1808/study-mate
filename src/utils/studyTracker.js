import { doc, updateDoc, increment, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

export const endStudySession = async (minutes) => {
  const user = auth.currentUser;
  if (!user) return;

  const userRef = doc(db, "users", user.uid);

  await updateDoc(userRef, {
    totalMinutes: increment(minutes),
    totalSessions: increment(1),
    lastSessionAt: serverTimestamp(),
  });
};
