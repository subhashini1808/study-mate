import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import "./UserDashboard.css";

function UserDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionAt: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }

      setUser(currentUser);

      const userRef = doc(db, "users", currentUser.uid);

      // Create user doc ONLY first time
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        await setDoc(userRef, {
          email: currentUser.email,
          totalMinutes: 0,
          totalSessions: 0,
          lastSessionAt: null,
        });
      }

      // REAL TIME LISTENER
      const unsubscribe = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
          setStats(docSnap.data());
        }
      });

      return unsubscribe;
    });

    return () => unsubAuth();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const hours = Math.floor(stats.totalMinutes / 60);
  const minutes = stats.totalMinutes % 60;

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-card">
        <h2>Welcome back, {user?.email}</h2>
        <p>Your real-time study progress 📈</p>

        <div className="stats-grid">
          <div className="stat-box">
            <h3>🧠 Study Time</h3>
            <p>
              {hours} hrs {minutes} mins
            </p>
          </div>

          <div className="stat-box">
            <h3>📊 Total Sessions</h3>
            <p>{stats.totalSessions}</p>
          </div>

          <div className="stat-box">
            <h3>📅 Last Session</h3>
            <p>
              {stats.lastSessionAt
                ? new Date(stats.lastSessionAt.seconds * 1000).toLocaleString()
                : "Start a session"}
            </p>
          </div>
        </div>

        {/* QUICK ACCESS — Focus Timer REMOVED */}
        <h3 className="quick-access-heading">Quick Access</h3>

        <div className="quick-access-links">
          <Link to="/study-rooms" className="quick-link">
            📝 Study Rooms
          </Link>

          <Link to="/study-partner-match" className="quick-link">
            🤝 Partner Match
          </Link>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
}

export default UserDashboard;
