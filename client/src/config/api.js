const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://server-ocdr.onrender.com"
    // ? "http://localhost:3000"
    : "http://localhost:3000";

export default API_BASE;