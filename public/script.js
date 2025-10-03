const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

let conversationHistory = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Append user's message to the UI
  appendMessage("user", userMessage);

  // 2. Add user's message to conversation history
  conversationHistory.push({ role: "user", text: userMessage });

  // 3. Clear the input field
  input.value = "";

  // 4. Show a thinking indicator and call the backend
  const thinkingMessage = appendMessage("bot", "Gemini is thinking...");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error("Something went wrong. Please try again.");
    }

    const responseData = await response.json();

    if (responseData.success) {
      const botMessageText = responseData.data;
      // 5. Update the "thinking" message with the actual response
      thinkingMessage.textContent = botMessageText;
      // 6. Add bot's response to conversation history
      conversationHistory.push({ role: "model", text: botMessageText });
    } else {
      throw new Error(responseData.message || "An error occurred.");
    }
  } catch (error) {
    thinkingMessage.textContent = `Error: ${error.message}`;
    thinkingMessage.style.color = "red";
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the message element to allow modification
}
