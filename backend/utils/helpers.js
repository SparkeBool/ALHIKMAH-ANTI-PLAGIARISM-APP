import jwt from "jsonwebtoken";

export const generateToken = (userId, role = "user") => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

export const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id, user.role);

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
    user: user.getPublicProfile(),
  });
};

export const calculateSimilarityStatus = (percentage) => {
  if (percentage <= 15) return "good";
  if (percentage <= 50) return "warning";
  return "critical";
};

export const deleteFile = async (filePath) => {
  try {
    const fs = await import("fs").then((m) => m.promises);
    await fs.unlink(filePath);
  } catch (error) {
    console.error("Error deleting file:", error);
  }
};
