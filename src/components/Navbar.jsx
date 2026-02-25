import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import "./Navbar.css";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <h1>📘 StudyMate</h1>

        <div className="nav-links">
          {!user ? (
            <>
              <Link to="/">Home</Link>
              <Link to="/login" className="login-btn">Login</Link>
            </>
          ) : (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/study-partner-match">Match</Link>
              <Link to="/parental-dashboard">Parent</Link>
              <Link to="/studypal">StudyPal</Link>
              <Link to="/settings">Settings</Link>
              <button onClick={handleLogout} className="login-btn">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
