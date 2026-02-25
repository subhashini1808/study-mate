import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import "./StudyRooms.css";

const AvailableRooms = () => {
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, "rooms"),
      where("type", "==", "availability"),
      orderBy("studyTime", "asc") // Old → New
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const now = new Date();

        const roomsList = snapshot.docs
          .map((doc) => {
            const data = doc.data();

            let convertedTime = null;

            if (data.studyTime) {
              if (typeof data.studyTime.toDate === "function") {
                convertedTime = data.studyTime.toDate();
              } else {
                convertedTime = new Date(data.studyTime);
              }
            }

            return {
              id: doc.id,
              ...data,
              studyTime: convertedTime,
            };
          })
          .filter(
            (room) =>
              room.studyTime &&
              !isNaN(room.studyTime.getTime()) &&
              room.studyTime.getTime() >= now.getTime() - 60000
          )
          .sort((a, b) => a.studyTime - b.studyTime); // Ensure correct order

        setRooms(roomsList);
      },
      (error) => {
        console.error("AvailableRooms error:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  if (rooms.length === 0) {
    return (
      <div className="room-container">
        <h2>📭 No Upcoming Study Room</h2>
        <p>Create or find a match to start a room.</p>
      </div>
    );
  }

  return (
    <div className="room-container">
      <h2>📚 Available Study Rooms</h2>

      {rooms.map((room) => {
        const displayTime =
          room.studyTime && !isNaN(room.studyTime.getTime())
            ? room.studyTime.toLocaleString("en-GB")
            : new Date().toLocaleString("en-GB"); // ✅ Present date if invalid

        return (
          <div key={room.id} className="room-card">
            <h3>{room.name}</h3>
            <p><strong>Room ID:</strong> {room.id}</p>
            <p><strong>Subject:</strong> {room.subject}</p>
            <p><strong>Style:</strong> {room.style}</p>
            <p>
              <strong>Starts At:</strong> {displayTime}
            </p>

            <Link to={`/room/${room.id}`}>
              <button>🔐 Join Room</button>
            </Link>
          </div>
        );
      })}
    </div>
  );
};

export default AvailableRooms;