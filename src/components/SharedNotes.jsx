import React, { useState, useEffect } from "react";
import { db } from "../firebase/firebaseConfig";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import "../styles/StudyRooms.css";

const SharedNotes = ({ roomId }) => {
  const [notes, setNotes] = useState("");
  const auth = getAuth();

  useEffect(() => {
    if (!roomId || !auth.currentUser) return;

    const roomRef = doc(db, "rooms", roomId);

    const unsubscribe = onSnapshot(
      roomRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setNotes(docSnap.data().sharedNotes || "");
        }
      },
      (error) => {
        console.error("Notes listener error:", error);
      }
    );

    return () => unsubscribe();
  }, [roomId, auth.currentUser]);

  const handleChange = async (e) => {
    if (!auth.currentUser || !roomId) return;

    const value = e.target.value;
    setNotes(value);

    try {
      await updateDoc(doc(db, "rooms", roomId), {
        sharedNotes: value
      });
    } catch (error) {
      console.error("Update notes error:", error);
    }
  };

  return (
    <div className="shared-notes">
      <h4>Shared Notes</h4>
      <textarea
        value={notes}
        onChange={handleChange}
        placeholder="Type collaborative notes here..."
      />
    </div>
  );
};

export default SharedNotes;