import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const StudyRooms = () => {
  const [rooms, setRooms] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(
      collection(db, "rooms"),
      where("type", "==", "availability"),
      orderBy("studyTime", "asc") // Old → New
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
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
        .sort((a, b) => {
          if (!a.studyTime) return 1;
          if (!b.studyTime) return -1;
          return a.studyTime - b.studyTime;
        });

      setRooms(roomsList);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="study-rooms-container">
      <h2>📚 Available Study Rooms</h2>

      {rooms.length === 0 && <p>No study rooms yet.</p>}

      <div className="rooms-grid">
        {rooms.map((room) => {
          const displayTime =
            room.studyTime && !isNaN(room.studyTime.getTime())
              ? room.studyTime.toLocaleString("en-GB")
              : new Date().toLocaleString("en-GB"); // ✅ Present date if invalid

          return (
            <div key={room.id} className="room-card">
              <h3>{room.name}</h3>
              <p><strong>Subject:</strong> {room.subject}</p>
              <p><strong>Style:</strong> {room.style}</p>
              <p>
                <strong>Starts:</strong> {displayTime}
              </p>

              <button onClick={() => navigate(`/room/${room.id}`)}>
                Join Room
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StudyRooms;