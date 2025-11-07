const API_BASE =
  process.env.NODE_ENV === "production"
    // ? "https://proyecto-final-pp-4-back.vercel.app"
    ? "http://localhost:3000"
    : "http://localhost:3000";

export default API_BASE;