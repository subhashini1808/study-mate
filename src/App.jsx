import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import UserDashboard from "./pages/UserDashboard";
import MatchPartner from "./pages/MatchPartner";
import ParentalDashboard from "./pages/ParentalDashboard";
import StudyPal from "./pages/StudyPal";
import SettingsPage from "./pages/SettingsPage";
import StudyRooms from "./pages/StudyRooms";
import RoomPage from "./pages/RoomPage";
import Navbar from "./components/Navbar";
import ParticlesBackground from "./components/ParticlesBackground";

function App() {
  const [rooms, setRooms] = useState([]);

  return (
    <Router>
      <ParticlesBackground />
      <div className="container">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/study-partner-match" element={<MatchPartner setRooms={setRooms} />} />
          <Route path="/study-rooms" element={<StudyRooms rooms={rooms} />} />
          <Route path="/room/:id" element={<RoomPage />} />
          <Route path="/parental-dashboard" element={<ParentalDashboard />} />
          <Route path="/studypal" element={<StudyPal />} /> 
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
