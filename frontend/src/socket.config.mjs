import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

if (!SOCKET_URL) {
  alert("Socket URL is not defined. Please check your .env file.");
  console.log("Socket URL:", SOCKET_URL);
}

const socket = io(SOCKET_URL, {
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  autoConnect: true,
});


socket.on('connect', () => {
    console.log('Connected to server');
  });

export default socket;


