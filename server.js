
const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");
const cors = require("cors");
const Url = require("./models/Url");

const app = express();

// middleware
app.use(express.json());
app.use(cors());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/urlShortener", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Home route
app.get("/", (req, res) => {
  res.send("URL Shortener API Running");
});

// Create short URL
app.post("/shorten", async (req, res) => {
  const { originalUrl } = req.body;
  if (!originalUrl) {
    return res.status(400).json({ error: "originalUrl is required" });
  }

  try {
    let url = await Url.findOne({ originalUrl });

    if (url) {
      return res.json(url);
    }

    const shortId = shortid.generate();

    url = new Url({
      originalUrl,
      shortId
    });

    await url.save();

    res.json(url);
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
});

// Redirect to original URL
app.get("/:shortId", async (req, res) => {
  try {
    const url = await Url.findOne({ shortId: req.params.shortId });

    if (url) {
      return res.redirect(url.originalUrl);
    } else {
      return res.status(404).json({ error: "Not Found" });
    }
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});