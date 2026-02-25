import React, { useState } from "react";
import "../styles/StudyRooms.css";

// 🔥 Firebase (ADDED)
import { getAuth } from "firebase/auth";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const RoomCard = ({ room }) => {
  const [notes, setNotes] = useState("");
  const auth = getAuth();

  // 🔥 JOIN ROOM (shared logic)
  const joinRoom = async () => {
    const user = auth.currentUser;

    if (!user) {
      alert("Please login to join the room");
      return;
    }

    try {
      await updateDoc(doc(db, "studyRooms", room.id), {
        members: arrayUnion(user.uid),
      });

      alert("Joined room successfully!");
    } catch (error) {
      console.error("Join room error:", error);
      alert("Failed to join room");
    }
  };

  return (
    <div className="room-card">
      {/* 🔹 Room Info */}
      <h3>{room.name}</h3>

      <p><strong>Subject:</strong> {room.subject}</p>
      <p><strong>Study Style:</strong> {room.style}</p>
      <p><strong>Availability:</strong> {room.availability}</p>

      <p>
        <strong>Members:</strong>{" "}
        {room.members ? room.members.length : 0}
      </p>

      {/* 🔹 Join Button */}
      <button onClick={joinRoom}>Join Room</button>

      {/* 🔹 Shared Notes (YOUR ORIGINAL FEATURE – KEPT) */}
      <div className="shared-notes">
        <h4>Shared Notes</h4>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Type collaborative notes here..."
        ></textarea>
      </div>
    </div>
  );
};

export default RoomCard;
