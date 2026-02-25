import React, { useState, useEffect } from "react";
import { db } from "../firebase/firebaseConfig";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import "../pages/StudyRooms.css";

const ChatBox = ({ roomId }) => {
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const auth = getAuth();

  useEffect(() => {
    if (!roomId || !auth.currentUser) return;

    const q = query(
      collection(db, "rooms", roomId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setMessages(snapshot.docs.map(doc => doc.data()));
      },
      (error) => {
        console.error("Chat listener error:", error);
      }
    );

    return () => unsubscribe();
  }, [roomId, auth.currentUser]);

  const sendMessage = async () => {
    if (!msg.trim() || !auth.currentUser || !roomId) return;

    try {
      await addDoc(collection(db, "rooms", roomId, "messages"), {
        sender: auth.currentUser.email || "User",
        text: msg,
        createdAt: serverTimestamp()
      });
      setMsg("");
    } catch (error) {
      console.error("Send message error:", error);
    }
  };

  return (
    <div className="chat-box">
      <h4>Live Chat</h4>
      <div className="chat-messages">
        {messages.map((m, i) => (
          <p key={i}><strong>{m.sender}:</strong> {m.text}</p>
        ))}
      </div>
      <div className="chat-input">
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Type message"
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default ChatBox;