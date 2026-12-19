import { io } from "socket.io-client";
import { BACKEND_URL } from "../config/api.js";

const socket = io(BACKEND_URL, {
  withCredentials: true,
  autoConnect: false,
});

export default socket;
