import express from "express";
import Redis from "ioredis";

const app = express();

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/leaderboard/points", async (req, res) => {
  const { userId, points } = req.body;

  if (!userId || !points) {
    return res.status(400).json({ error: "Please provide userId and points" });
  }

  const updatePoints = await redis.zincrby("leaderboard", points, userId);

  return res
    .status(200)
    .json({ message: "Points updated successfully", score: updatePoints });
});

app.get("/leaderboard", async (req, res) => {
  const leaderboard = await redis.zrevrange("leaderboard", 0, 9, "withscores");

  const formattedLeaderboard = [];
  for (let i = 0; i < leaderboard.length; i += 2) {
    formattedLeaderboard.push({
      userId: leaderboard[i],
      points: parseInt(leaderboard[i + 1], 10),
    });
  }

  return res.status(200).json(formattedLeaderboard);
});

app.post("/leaderboard/dummy", async (req, res) => {
  const args = [];
  for (let i = 0; i < 100; i++) {
    args.push(Math.floor(Math.random() * 1000));
    args.push(`user${i}`);
  }
  await redis.zadd("leaderboard", ...args);
  return res.status(200).json({ message: "Dummy data added successfully" });
});

app.get("/leaderboard/:userId/rank", async (req, res) => {
  const id = req.params.userId;

  const rank = await redis.zrevrank("leaderboard", id);

  return res.status(200).json(rank);
});

app.listen(3000, () =>
  console.log("Server is running on http://localhost:3000"),
);
