const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    const brain = req.body.brain || "phi3";

    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: brain,
        messages: [
          {
            role: "system",
            content: "You are LeChat, a helpful, casual AI chatbot. Talk naturally, keep replies clear, and do not act weird or overly futuristic."
          },
          {
            role: "user",
            content: userMessage
          }
        ],
        stream: false
      })
    });

    const data = await response.json();

    if (!data.message || !data.message.content) {
      console.log(data);
      return res.json({
        reply: "LeChat got a weird response from Ollama."
      });
    }

    res.json({
      reply: data.message.content
    });

  } catch (err) {
    console.log(err);

    res.json({
      reply: "Error talking to local AI."
    });
  }
});

app.listen(3000, () => {
  console.log("LeChat local server running on port 3000");
});