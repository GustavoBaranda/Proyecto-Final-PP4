
// const whiteList = [process.env.FRONTEND_URL];
const whiteList = ["https://proyecto-final-pp-4.vercel.app", "http://localhost:5173"];

// const whiteList: (string | undefined)[] = [];

export const corsConfig = {
  origin: function (origin, callback) {
    if (process.argv[2] === "--api") {
      whiteList.push(undefined);
    }
    if (!origin || whiteList.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Error de cors"));
    }
  },
  credentials: true,
};