import React, { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import "./ParentalDashboard.css";

export default function ParentalDashboard() {
  const [activity, setActivity] = useState([]);
  const [totals, setTotals] = useState({
    sessions: 0,
    minutes: 0,
    students: 0,
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const parentEmail = auth.currentUser.email;

    // ======================
    // 🔵 PERSIST STATS (users)
    // ======================
    const usersQ = query(
      collection(db, "users"),
      where("parentEmail", "==", parentEmail)
    );

    const unsubUsers = onSnapshot(usersQ, (snap) => {
      let minutes = 0;
      let sessions = 0;

      snap.forEach((d) => {
        const u = d.data();
        minutes += Number(u.totalMinutes || 0);
        sessions += Number(u.totalSessions || 0);
      });

      setTotals((prev) => ({
        ...prev,
        minutes,
        sessions,
        students: snap.size,
      }));
    });

    // ======================
    // 🟢 LIVE ACTIVITY (sessions)
    // ======================
    const sessionsQ = query(
      collection(db, "sessions"),
      where("parentEmail", "==", parentEmail),
      orderBy("createdAt", "desc")
    );

    const unsubSessions = onSnapshot(sessionsQ, (snap) => {
      let rows = [];

      snap.forEach((doc) => {
        const d = doc.data();

        rows.push({
          id: doc.id,
          name: d.name || "Student",
          sessions: 1,
          minutes: d.minutes || 0,
          last: d.createdAt
            ? d.createdAt.toDate().toLocaleString()
            : "--",
        });
      });

      setActivity(rows);
    });

    return () => {
      unsubUsers();
      unsubSessions();
    };
  }, []);

  return (
    <div className="parent-dashboard">

      <h2>Parental Dashboard (Real-Time)</h2>

      <div className="stats">
        <div className="card">
          <h3>Total Sessions</h3>
          <p>{totals.sessions}</p>
        </div>

        <div className="card">
          <h3>Total Focus Minutes</h3>
          <p>{totals.minutes}</p>
        </div>

        <div className="card">
          <h3>Total Students</h3>
          <p>{totals.students}</p>
        </div>
      </div>

      <h3 className="section-title">Student Activity</h3>

      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>Name</th>
            <th>Sessions</th>
            <th>Study Time</th>
            <th>Last Session</th>
          </tr>
        </thead>

        <tbody>
          {activity.map((u, i) => (
            <tr key={u.id}>
              <td>{activity.length - i}</td>
              <td>{u.name}</td>
              <td>{u.sessions}</td>
              <td>{u.minutes}</td>
              <td>{u.last}</td>
            </tr>
          ))}

          {activity.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                No sessions yet
              </td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  );
}
