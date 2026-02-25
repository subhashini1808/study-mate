import React from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

function HomePage() {
  return (
    <div className="home">
      <div className="hero-box">
        <h1>🚀 Welcome to <span className="highlight">StudyMate</span></h1>
        <p>Your smart companion for focused, effective learning. 📚</p>
        <div className="cta-buttons">
          <Link to="/signup" className="btn primary">Get Started</Link>
          <Link to="/login" className="btn secondary">Log In</Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
