import express from "express";
import { createServer } from "http";
const app = express();
import cookieParser from "cookie-parser";
import cors from "cors";
import Ai_service from "./src/api/v1/Ai/Ai.service.mjs";


app.use(cookieParser());
import { Server } from "socket.io";
import userSocket from "./src/api/v1/user/user.socket.mjs";
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const httpServer = createServer();
const io = new Server(httpServer, { 
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type"],

        credentials: true
    },
    pingInterval: 10000,
    pingTimeout: 5000,
    transports: ["websocket", "polling"]

 });

io.on("connection", (socket) => {
    console.log("New new client connected:", socket.id);
    userSocket(socket);

});

app.post("/api/chat", async (req, res) => {
   
    try {
      let code = req.body.code;
      console.log("Received code:", code);
      if (!code) {
          throw new Error("Code is required");
      }
        const response = await Ai_service.getAiResponse(code);
        res.json({ response });
    } catch (error) {
        console.error('Error in /api/chat:', error);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
});

httpServer.listen(3000, () => {
    console.log("Server is running on port 3000");
});
export default app;