import React, { useRef, useEffect, useState } from "react";
import { db } from "../firebase/firebaseConfig";
import { doc, updateDoc, onSnapshot } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import "../styles/Whiteboard.css";

const Whiteboard = ({ roomId }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState(null);
  const auth = getAuth();

  // ✅ Safe canvas setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return; // prevent crash

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return; // prevent crash

    ctx.lineCap = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#4a00e0";

    setContext(ctx);
  }, []);

  // ✅ Safe Firestore listener
  useEffect(() => {
    if (!roomId || !auth.currentUser || !context) return;

    const unsubscribe = onSnapshot(
      doc(db, "rooms", roomId),
      (docSnap) => {
        if (!docSnap.exists()) return;

        const imageData = docSnap.data().drawingData;
        if (!imageData) return;

        const img = new Image();
        img.src = imageData;
        img.onload = () => {
          const canvas = canvasRef.current;
          if (!canvas || !context) return;

          context.clearRect(0, 0, canvas.width, canvas.height);
          context.drawImage(img, 0, 0);
        };
      },
      (error) => {
        console.error("Whiteboard error:", error);
      }
    );

    return () => unsubscribe();
  }, [roomId, context, auth.currentUser]);

  const startDrawing = (e) => {
    if (!context) return;
    context.beginPath();
    context.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || !context) return;
    context.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    context.stroke();
  };

  const stopDrawing = async () => {
    if (!context || !auth.currentUser || !roomId) return;

    context.closePath();
    setIsDrawing(false);

    try {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const imageData = canvas.toDataURL();

      await updateDoc(doc(db, "rooms", roomId), {
        drawingData: imageData
      });
    } catch (error) {
      console.error("Whiteboard update error:", error);
    }
  };

  return (
    <div className="whiteboard-section">
      <h3 className="whiteboard-title">🧠 Collaborative Whiteboard</h3>
      <div className="whiteboard">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
        <div className="whiteboard-tools">
          <button
            onClick={() => {
              if (!context || !canvasRef.current) return;
              context.clearRect(
                0,
                0,
                canvasRef.current.width,
                canvasRef.current.height
              );
            }}
          >
            🧹 Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default Whiteboard;