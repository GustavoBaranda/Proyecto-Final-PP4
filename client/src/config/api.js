const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://server-ocdr.onrender.com"
    : process.env.REACT_APP_API_URL || "http://localhost:8000";

export default API_BASE;

// asdasds