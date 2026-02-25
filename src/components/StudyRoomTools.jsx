import React, { useState, useRef, useEffect } from "react";
import ChatBox from "./ChatBox";
import Whiteboard from "./Whiteboard";
import SharedNotes from "./SharedNotes";
import StudyTimer from "./StudyTimer";
import "./StudyRoomTools.css";

import { db } from "../firebase/firebaseConfig";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const StudyRoomTools = ({ roomId }) => {
  const [active, setActive] = useState("chat");
  const [activeCount, setActiveCount] = useState(0);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const auth = getAuth();
  const [user, setUser] = useState(null);

useEffect(() => {
  const unsubscribe = auth.onAuthStateChanged((u) => {
    setUser(u);
  });

  return () => unsubscribe();
}, [auth]);

  /* 🔥 JOIN ROOM → ADD USER */
  useEffect(() => {
    if (!roomId || !user) return;

    const userRef = doc(db, "rooms", roomId, "activeUsers", user.uid);

    setDoc(userRef, {
      email: user.email,
      joinedAt: serverTimestamp()
    });

    return () => {
      deleteDoc(userRef);
    };
  }, [roomId, user]);

  /* 🔥 REALTIME ACTIVE COUNT */
  useEffect(() => {
    if (!roomId) return;

    const activeRef = collection(db, "rooms", roomId, "activeUsers");

    const unsubscribe = onSnapshot(activeRef, (snapshot) => {
      setActiveCount(snapshot.size);
    });

    return () => unsubscribe();
  }, [roomId]);

  /* 🔥 AUTO EXIT IF ROOM ENDED */
  useEffect(() => {
    if (!roomId) return;

    const roomRef = doc(db, "rooms", roomId);

    const unsubscribe = onSnapshot(roomRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.ended === true) {
          navigate("/dashboard");
        }
      }
    });

    return () => unsubscribe();
  }, [roomId, navigate]);

  // 🔴 END ROOM BUTTON
  const handleEndRoom = async () => {
    try {
      // 1️⃣ Stop Timer
      if (timerRef.current) {
        await timerRef.current.endSession();
      }

      // 2️⃣ Update Firestore
      await updateDoc(doc(db, "rooms", roomId), {
        ended: true,
        endedAt: serverTimestamp()
      });

      // 3️⃣ Navigate Dashboard
      navigate("/dashboard");

    } catch (error) {
      console.error("End Room Error:", error);
    }
  };

  return (
    <div className="studyroom-tools">

      {/* 👥 ACTIVE MEMBERS */}
      <div className="active-members">
        👥 {activeCount} / 2
      </div>

      {/* ⏱ TIMER */}
      <StudyTimer ref={timerRef} roomId={roomId} />

      <button className="end-room-btn" onClick={handleEndRoom}>
        🔴 End Room
      </button>

      <div className="tool-tabs">
        <button
          onClick={() => setActive("chat")}
          className={active === "chat" ? "active" : ""}
        >
          💬 Chat
        </button>

        <button
          onClick={() => setActive("draw")}
          className={active === "draw" ? "active" : ""}
        >
          ✏️ Whiteboard
        </button>

        <button
          onClick={() => setActive("notes")}
          className={active === "notes" ? "active" : ""}
        >
          📝 Notes
        </button>

        <button
          onClick={() => setActive("youtube")}
          className={active === "youtube" ? "active" : ""}
        >
          ▶️ YouTube
        </button>

        <button
          onClick={() => setActive("google")}
          className={active === "google" ? "active" : ""}
        >
          🌐 Google
        </button>
      </div>

      <div className="tool-content">
        {active === "chat" && <ChatBox roomId={roomId} />}
        {active === "draw" && <Whiteboard roomId={roomId} />}
        {active === "notes" && <SharedNotes roomId={roomId} />}

        {active === "youtube" && (
          <iframe
            title="YouTube"
            src="https://www.youtube.com/embed?listType=search&list=study"
            allowFullScreen
          />
        )}

        {active === "google" && (
          <iframe
            title="Google"
            src="https://www.google.com/webhp?igu=1"
          />
        )}
      </div>
    </div>
  );
};

export default StudyRoomTools;