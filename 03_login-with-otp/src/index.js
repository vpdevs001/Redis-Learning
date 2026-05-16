import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const otpKey = (phone) => `otp:${phone}`;

app.post("/otp", async (req, res) => {
  const { phone } = req.body;
  const otp = Math.floor(100000 + Math.random() * 90000).toString();

  await redis.set(otpKey(phone), otp, "EX", 30);

  res.json({ message: "OTP sent", otp });
});

app.post("/otp/verify", async (req, res) => {
  const { phone, otp } = req.body;
  const savedOTP = await redis.get(otpKey(phone));

  if (!savedOTP)
    return res.status(400).json({ message: "OTP Expired or not found" });

  if (savedOTP !== otp) return res.json(400).status({ message: "Invalid OTP" });

  await redis.del(otpKey(phone));
  res.json({ message: "OTP Verified successfully" });
});

app.get("/otp/:phone/ttl", async (req, res) => {
  const ttl = await redis.ttl(otpKey(req.params.phone));
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
