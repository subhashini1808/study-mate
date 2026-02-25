import React, {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import {
  doc,
  updateDoc,
  increment,
  serverTimestamp,
  addDoc,
  collection,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import emailjs from "@emailjs/browser";
import "./StudyTimer.css";

const SERVICE_ID = "service_jyqgzuf";
const TEMPLATE_ID = "template_6mmoey8";
const PUBLIC_KEY = "Rf3OPENu1hftiTi1G";
const PARENT_EMAIL = "subhashinimuthusamy73@gmail.com";

const StudyTimer = forwardRef((props, ref) => {
  const [seconds, setSeconds] = useState(0);
  const secondsRef = useRef(0);
  const timerRef = useRef(null);
  const sentStart = useRef(false);
  const hasEnded = useRef(false);

  // ⏱ START TIMER
  useEffect(() => {
    console.log("TIMER STARTED");

    timerRef.current = setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
      console.log("TIMER CLEANED");
    };
  }, []);

  // 📊 Increment total minutes in users collection
  useEffect(() => {
    if (seconds > 0 && seconds % 60 === 0 && auth.currentUser) {
      updateDoc(doc(db, "users", auth.currentUser.uid), {
        totalMinutes: increment(1),
      });
      console.log("1 minute added to totalMinutes");
    }
  }, [seconds]);

  // 📧 SESSION STARTED MAIL
  useEffect(() => {
    if (!auth.currentUser || sentStart.current) return;

    sentStart.current = true;

    console.log("SENDING SESSION START MAIL");

    updateDoc(doc(db, "users", auth.currentUser.uid), {
      totalSessions: increment(1),
      lastSessionAt: serverTimestamp(),
    });

    emailjs
      .send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          email: PARENT_EMAIL,
          student: auth.currentUser.email,
          event: "Session Started",
          minutes: 0,
          time: new Date().toLocaleString(),
        },
        PUBLIC_KEY
      )
      .then(() => {
        console.log("SESSION START MAIL SENT");
      })
      .catch((err) => {
        console.error("START MAIL ERROR:", err);
      });
  }, []);

  // 🔴 END SESSION (Connected to End Room button)
  const endSession = async () => {
    console.log("END SESSION TRIGGERED");
    console.log("Seconds:", secondsRef.current);

    if (!auth.currentUser || hasEnded.current) {
      console.log("Already ended or no user");
      return;
    }

    hasEnded.current = true;

    clearInterval(timerRef.current); // stop timer
    console.log("Timer stopped");

    const minutes = Math.floor(secondsRef.current / 60);
    console.log("Calculated Minutes:", minutes);

    // ✅ IMPORTANT: allow even 0 minutes (so mail always sends)
    try {
      // 🔥 Save session in Firestore
      await addDoc(collection(db, "sessions"), {
        uid: auth.currentUser.uid,
        childEmail: auth.currentUser.email,
        minutes,
        parentEmail: PARENT_EMAIL,
        createdAt: serverTimestamp(),
      });

      console.log("Session saved to Firestore");

      // 🔥 Send FINISH mail
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          email: PARENT_EMAIL,
          student: auth.currentUser.email,
          event: "Session Finished",
          minutes,
          time: new Date().toLocaleString(),
        },
        PUBLIC_KEY
      );

      console.log("SESSION FINISH MAIL SENT");
    } catch (error) {
      console.error("END SESSION ERROR:", error);
    }
  };

  // Expose to parent (End Room button)
  useImperativeHandle(ref, () => ({
    endSession,
  }));

  // ⏭ Skip Study
  const skipStudy = () => {
    console.log("SKIP STUDY CLICKED");

    if (!auth.currentUser) return;

    hasEnded.current = true;
    clearInterval(timerRef.current);

    emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      {
        email: PARENT_EMAIL,
        student: auth.currentUser.email,
        event: "Skipped Study",
        minutes: 0,
        time: new Date().toLocaleString(),
      },
      PUBLIC_KEY
    );
  };

  const formatTime = () => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="study-timer">
      <h4>⏱ Study Timer</h4>
      <p>{formatTime()}</p>
      <button onClick={skipStudy}>Skip Study</button>
    </div>
  );
});

export default StudyTimer;