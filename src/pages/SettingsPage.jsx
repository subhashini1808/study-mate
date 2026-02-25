import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./SettingsPage.css";

export default function Settings() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();

  /* =========================
     LOAD USER DATA
  ========================== */
  useEffect(() => {
    const fetchUser = async () => {
      if (!auth.currentUser) return;

      const docRef = doc(db, "users", auth.currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setName(data.name || "");
        setParentEmail(data.parentEmail || "");
      }

      setEmail(auth.currentUser.email);
    };

    fetchUser();
  }, []);

  /* =========================
     SAVE PROFILE
  ========================== */
  const handleSave = async () => {
    try {
      if (!auth.currentUser) return;

      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        name: name,
        parentEmail: parentEmail,
      });

      // Show success message inside card
      setSuccessMessage("Profile Updated Successfully!");

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);

    } catch (error) {
      console.error("Update Error:", error);
    }
  };

  /* =========================
     LOGOUT
  ========================== */
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className="settings-page">
      <div className="settings-card">
        <h2>Settings</h2>

        {/* Success Message */}
        {successMessage && (
          <div className="success-popup">
            {successMessage}
          </div>
        )}

        <label>Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label>Email</label>
        <input type="email" value={email} disabled />

        <label>Parent Email</label>
        <input
          type="email"
          value={parentEmail}
          onChange={(e) => setParentEmail(e.target.value)}
        />

        <button className="save-btn" onClick={handleSave}>
          Save
        </button>

        <button className="logout-btn" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
}