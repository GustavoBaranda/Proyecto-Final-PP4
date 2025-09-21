import cors from "cors";
import { config } from "../config/index.js";
import { createAppError } from "../utils/createAppError.js";

export const corsHandler = ({ acceptedOrigins = config.origins } = {}) =>
  cors({
    origin: (origin, callback) => {
      if (!origin || acceptedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(
        createAppError(403, `CORS block for origin: ${origin}`, "cors"),
      );
    },
    credentials: true,
  });
