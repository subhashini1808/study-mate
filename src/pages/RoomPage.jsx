import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import StudyRoomTools from "../components/StudyRoomTools";
import { db } from "../firebase/firebaseConfig";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import "../styles/RoomPage.css";

const RoomPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [enteredPassword, setEnteredPassword] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");

  const handleJoin = async () => {
  try {
    const roomRef = doc(db, "rooms", id);
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) {
      setError("Room not found");
      return;
    }

    const foundRoom = roomSnap.data();

    const now = new Date();
    const openTime = new Date(foundRoom.studyTime);

    if (now < openTime) {
      setError(`Room opens at ${openTime.toLocaleString()}`);
      return;
    }

    if (foundRoom.password !== enteredPassword) {
      setError("Incorrect password");
      return;
    }

    // 🚀 ADD THIS PART (IMPORTANT)
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setError("Please login first");
      return;
    }

    if (foundRoom.memberCount >= 2) {
      setError("Room is already full (2/2)");
      return;
    }

    await updateDoc(roomRef, {
      memberCount: increment(1),
    });

    // ----------------------------------

    setRoom({ id, ...foundRoom, memberCount: foundRoom.memberCount + 1 });
    setAuthorized(true);

  } catch (err) {
    console.error(err);
    setError("Something went wrong");
  }
};

  if (!authorized) {
    return (
      <div className="room-page">
        <div className="room-card">
          <h2>🔐 Join Study Room</h2>

          <p><strong>Room ID:</strong> {id}</p>

          <input
            type="password"
            placeholder="Enter Room Password"
            value={enteredPassword}
            onChange={(e) => setEnteredPassword(e.target.value)}
          />

          <button onClick={handleJoin}>
            Join Room
          </button>

          {error && <p className="error-text">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="room-container">
      <h2>{room.name}</h2>
      <p><strong>Room ID:</strong> {room.id}</p>
      <p><strong>Subject:</strong> {room.subject}</p>
      <p><strong>Style:</strong> {room.style}</p>

      <StudyRoomTools roomId={room.id} />
    </div>
  );
};

export default RoomPage;