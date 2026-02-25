const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Test Route
app.get("/", (req, res) => {
  res.send("Node + Express backend is running 🚀");
});

// Demo API
app.post("/api/demo", (req, res) => {
  const { message } = req.body;

  res.json({
    reply: `Server received: ${message}`
  });
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});