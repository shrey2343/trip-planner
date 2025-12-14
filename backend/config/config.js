export const config = {
  PORT: process.env.PORT || 3000,
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/tripplanner",
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key-here-2024",
  JWT_EXPIRES: process.env.JWT_EXPIRES || "30d",
  NODE_ENV: process.env.NODE_ENV || "development"
};
