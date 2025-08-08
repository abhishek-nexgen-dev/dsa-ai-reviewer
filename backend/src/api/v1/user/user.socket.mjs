import AiService from "../Ai/Ai.service.mjs";

let userSocket = (socket) => {
   socket.on('reviewCode', async (data) => {
    try {
      console.log("Received code for review:", data);
      if (!data.code) {
        throw new Error("Code is required for review");
      }
      const response = await AiService.getAiResponse(data.code);
      console.log("Review response:", response);
      socket.emit('reviewResponse', { response });
    } catch (error) {
      console.error('Error in reviewCode:', error);
      socket.emit('reviewError', { error: error.message || 'Internal Server Error' });
    }
  });
}


export default userSocket;