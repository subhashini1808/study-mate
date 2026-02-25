import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import "./MatchPartner.css";
import { getAuth } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import {
  doc,
  setDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  increment
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

/* ✅ EMAILJS PUBLIC KEY */
emailjs.init("Rf3OPENu1hftiTi1G");

/* ROOM GENERATOR */
function generateRoomDetails(matchData) {
  return {
    id: `ROOM-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    password: Math.random().toString(36).substr(2, 8),
    name: `${matchData.subject} Study Room`,
    type: "availability",
    memberCount: 1,
    ...matchData,
  };
}

const MatchPartner = () => {
  const [formData, setFormData] = useState({
    subject: "",
    style: "",
    studyDate: "",
    studyClock: "",
  });

  const [showMatchPopup, setShowMatchPopup] = useState(false);
  const [createdRoomId, setCreatedRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setEmailError("");

    const auth = getAuth();
    const user = auth.currentUser;

    if (!user || !user.email) {
      alert("Please login first.");
      setLoading(false);
      return;
    }

    const normalizedDate = formData.studyDate;
    const normalizedTime = formData.studyClock;
    const studyDateTime = new Date(`${normalizedDate}T${normalizedTime}`);

    try {
      const roomsRef = collection(db, "rooms");

      const q = query(
        roomsRef,
        where("subject", "==", formData.subject),
        where("style", "==", formData.style),
        where("studyDate", "==", normalizedDate),
        where("studyClock", "==", normalizedTime)
      );

      const snapshot = await getDocs(q);

      // ✅ IF ROOM EXISTS
      if (!snapshot.empty) {
        const existingRoomDoc = snapshot.docs[0];
        const existingRoomId = existingRoomDoc.id;

        // 🔥 Check activeUsers count
        const activeUsersRef = collection(
          db,
          "rooms",
          existingRoomId,
          "activeUsers"
        );

        const activeSnapshot = await getDocs(activeUsersRef);

        if (activeSnapshot.size >= 2) {
          alert("Room already full");
          setLoading(false);
          return;
        }

        // ✅ Keep increment logic same
        await updateDoc(doc(db, "rooms", existingRoomId), {
          memberCount: increment(1),
        });

        setCreatedRoomId(existingRoomId);
        setShowMatchPopup(true);
        setLoading(false);
        return;
      }

      // 🆕 CREATE NEW ROOM
      const room = generateRoomDetails({
        subject: formData.subject,
        style: formData.style,
        studyTime: studyDateTime,
        userId: user.uid,
      });

      await setDoc(doc(db, "rooms", room.id), {
        name: room.name,
        subject: room.subject,
        style: room.style,
        password: room.password,
        studyDate: normalizedDate,
        studyClock: normalizedTime,
        studyTime: studyDateTime,
        userId: room.userId,
        type: room.type,
        memberCount: 1,
        createdAt: serverTimestamp(),
        sharedNotes: "",
        drawingData: "",
      });

      await emailjs.send(
        "service_jyqgzuf",
        "template_fgeoeqw",
        {
          email: user.email,
          name: user.email.split("@")[0],
          room_id: room.id,
          room_password: room.password,
          subject: room.subject,
          study_style: room.style,
          availability: studyDateTime.toLocaleString("en-GB"),
        },
        "Rf3OPENu1hftiTi1G"
      );

      setCreatedRoomId(room.id);
      setShowMatchPopup(true);
    } catch (err) {
      console.error("Error:", err);
      setEmailError("Something went wrong");
    }

    setLoading(false);
  };

  return (
    <div className="match-partner">
      <h2>Find a Study Partner</h2>

      <form onSubmit={handleSubmit}>
        <label>
          Subject:
          <select
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
          >
            <option value="">Select</option>
            <option>Math</option>
            <option>Science</option>
            <option>History</option>
          </select>
        </label>

        <label>
          Study Style:
          <select
            name="style"
            value={formData.style}
            onChange={handleChange}
            required
          >
            <option value="">Select</option>
            <option>Solo w/ Check-ins</option>
            <option>Pair Programming</option>
            <option>Discussion-Based</option>
          </select>
        </label>

        <label>
          Study Date:
          <input
            type="date"
            name="studyDate"
            value={formData.studyDate}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Study Time:
          <input
            type="time"
            name="studyClock"
            value={formData.studyClock}
            onChange={handleChange}
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Matching..." : "Find Match"}
        </button>
      </form>

      {showMatchPopup && (
        <div className="popup">
          <div className="popup-content">
            <h3>🎉 Match Created!</h3>
            <p>Room details sent to your email 📧</p>

            {emailError && <p style={{ color: "red" }}>{emailError}</p>}

            <button onClick={() => navigate("/study-rooms")}>
              Go to Available Rooms
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchPartner;