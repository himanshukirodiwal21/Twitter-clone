// import express from "express";
// import cors from "cors";
// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import User from "./models/user.js";
// import Tweet from "./models/tweet.js";
// dotenv.config();
// const app = express();
// app.use(cors());
// app.use(express.json());

// app.get("/", (req, res) => {
//   res.send("Twiller backend is running successfully");
// });

// const port = process.env.PORT || 5000;
// const url = process.env.MONGODB_URI;

// mongoose
//   .connect(url)
//   .then(() => {
//     console.log("✅ Connected to MongoDB");
//     app.listen(port, () => {
//       console.log(`🚀 Server running on port ${port}`);
//     });
//   })
//   .catch((err) => {
//     console.error("❌ MongoDB connection error:", err.message);
//   });


// //Register
// app.post("/register", async (req, res) => {
//   try {
//     const existinguser = await User.findOne({ email: req.body.email });
//     if (existinguser) {
//       return res.status(200).send(existinguser);
//     }
//     const newUser = new User(req.body);
//     await newUser.save();
//     return res.status(201).send(newUser);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });
// // loggedinuser
// app.get("/loggedinuser", async (req, res) => {
//   try {
//     const { email } = req.query;
//     if (!email) {
//       return res.status(400).send({ error: "Email required" });
//     }
//     const user = await User.findOne({ email: email });
//     return res.status(200).send(user);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });
// // update Profile
// app.patch("/userupdate/:email", async (req, res) => {
//   try {
//     const { email } = req.params;
//     const updated = await User.findOneAndUpdate(
//       { email },
//       { $set: req.body },
//       { new: true, upsert: false }
//     );
//     return res.status(200).send(updated);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });
// // Tweet API

// // POST
// app.post("/post", async (req, res) => {
//   try {
//     const tweet = new Tweet(req.body);
//     await tweet.save();
//     return res.status(201).send(tweet);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });
// // get all tweet
// app.get("/post", async (req, res) => {
//   try {
//     const tweet = await Tweet.find().sort({ timestamp: -1 }).populate("author");
//     return res.status(200).send(tweet);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });
// //  LIKE TWEET
// app.post("/like/:tweetid", async (req, res) => {
//   try {
//     const { userId } = req.body;
//     const tweet = await Tweet.findById(req.params.tweetid);
//     if (!tweet.likedBy.includes(userId)) {
//       tweet.likes += 1;
//       tweet.likedBy.push(userId);
//       await tweet.save();
//     }
//     res.send(tweet);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });
// // retweet 
// app.post("/retweet/:tweetid", async (req, res) => {
//   try {
//     const { userId } = req.body;
//     const tweet = await Tweet.findById(req.params.tweetid);
//     if (!tweet.retweetedBy.includes(userId)) {
//       tweet.retweets += 1;
//       tweet.retweetedBy.push(userId);
//       await tweet.save();
//     }
//     res.send(tweet);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });




// backend/index.js
import 'dotenv/config'; // loads .env
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import User from "./models/user.js";
import Tweet from "./models/tweet.js";

const app = express();
app.use(cors());
app.use(express.json());

// Request logger for debugging
app.use((req, res, next) => {
  console.log(`[REQ] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

/* -------------------------
   ROUTES (register them BEFORE connecting)
   ------------------------- */

// root
app.get("/", (req, res) => {
  console.log("HIT / route");
  res.send("Twiller backend is running successfully");
});

// Register
app.post("/register", async (req, res) => {
  try {
    const existinguser = await User.findOne({ email: req.body.email });
    if (existinguser) {
      return res.status(200).send(existinguser);
    }
    const newUser = new User(req.body);
    await newUser.save();
    return res.status(201).send(newUser);
  } catch (error) {
    return res.status(400).send({ error: error.message });
  }
});

// loggedinuser
// app.get("/loggedinuser", async (req, res) => {
//   try {
//     const { email } = req.query;
//     if (!email) {
//       return res.status(400).send({ error: "Email required" });
//     }
//     const user = await User.findOne({ email: email });
//     return res.status(200).send(user);
//   } catch (error) {
//     return res.status(400).send({ error: error.message });
//   }
// });

// GET /loggedinuser
app.get("/loggedinuser", async (req, res) => {
  try {
    const { email, name, displayName, avatar } = req.query;

    if (!email) {
      return res.status(400).json({ error: "Email required" });
    }

    // Try to find existing user
    let user = await User.findOne({ email }).lean().exec();

    if (user) {
      // return found user
      return res.status(200).json(user);
    }

    // If no user, create a minimal user record automatically
    // (You can remove auto-create if you prefer explicit register)
    const username = email.split("@")[0].replace(/\W/g, "").slice(0, 30) || `user${Date.now()}`;
    const newUserData = {
      username,
      displayName: displayName || name || username,
      avatar: avatar || "", // optional, or use a default avatar URL
      email,
      bio: "",
      location: "",
      website: "",
      joinedDate: new Date(),
    };

    const newUser = new User(newUserData);
    await newUser.save();

    return res.status(201).json(newUser);
  } catch (error) {
    console.error("GET /loggedinuser error:", error);
    return res.status(500).json({ error: error.message });
  }
});


// update Profile
app.patch("/userupdate/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const updated = await User.findOneAndUpdate(
      { email },
      { $set: req.body },
      { new: true, upsert: false }
    );
    return res.status(200).send(updated);
  } catch (error) {
    return res.status(400).send({ error: error.message });
  }
});

// POST tweet
app.post("/post", async (req, res) => {
  try {
    const tweet = new Tweet(req.body);
    await tweet.save();
    return res.status(201).send(tweet);
  } catch (error) {
    return res.status(400).send({ error: error.message });
  }
});

// GET all tweets
app.get("/post", async (req, res) => {
  try {
    const tweet = await Tweet.find().sort({ timestamp: -1 }).populate("author");
    return res.status(200).send(tweet);
  } catch (error) {
    return res.status(400).send({ error: error.message });
  }
});

// Like tweet
app.post("/like/:tweetid", async (req, res) => {
  try {
    const { userId } = req.body;
    const tweet = await Tweet.findById(req.params.tweetid);
    if (!tweet.likedBy.includes(userId)) {
      tweet.likes += 1;
      tweet.likedBy.push(userId);
      await tweet.save();
    }
    res.send(tweet);
  } catch (error) {
    return res.status(400).send({ error: error.message });
  }
});

// Retweet
app.post("/retweet/:tweetid", async (req, res) => {
  try {
    const { userId } = req.body;
    const tweet = await Tweet.findById(req.params.tweetid);
    if (!tweet.retweetedBy.includes(userId)) {
      tweet.retweets += 1;
      tweet.retweetedBy.push(userId);
      await tweet.save();
    }
    res.send(tweet);
  } catch (error) {
    return res.status(400).send({ error: error.message });
  }
});

/* -------------------------
   DB connect + start server
   ------------------------- */

const port = process.env.PORT || 5001;
const url =
  process.env.MONGODB_URI ||
  process.env.MONGODB_URL ||
  process.env.MONGO_URI ||
  process.env.MONGO_URL ||
  process.env.MONOGDB_URL; // fallback for old typo

if (!url) {
  console.error("❌ Missing MongoDB connection string. Add MONGODB_URI in backend/.env");
  process.exit(1);
}

// show masked URI for debug (safe)
console.log("Using MongoDB URI (masked):", url.replace(/(mongodb.*:\/\/[^:]+:)[^@]+(@.*)/, "$1***$2"));

mongoose
  .connect(url, { dbName: process.env.MONGODB_DBNAME || undefined })
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });
