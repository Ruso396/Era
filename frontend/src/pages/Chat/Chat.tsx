import React, { useEffect, useRef, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faCopy, faPaperPlane, faTimes } from "@fortawesome/free-solid-svg-icons";
import logo from "../../assets/ERA.png";

type Message = {
  id: number;
  sender: "ai" | "user";
  text: string;
};

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, sender: "ai", text: "How can I assist you?" },
  ]);
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (msgText?: string, idToUpdate?: number) => {
    const text = msgText ?? input.trim();
    if (!text) return;

    // editing
    if (idToUpdate) {
      setMessages((prev) =>
        prev.map((m) => (m.id === idToUpdate ? { ...m, text } : m))
      );
      setEditingId(null);
      setInput("");
      return;
    }

    // new message
    const userMessage: Message = { id: Date.now(), sender: "user", text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error("Network issue");
      const data = await res.json();
      const aiMessage: Message = {
        id: Date.now() + 1,
        sender: "ai",
        text: data.reply || "👾 No reply.",
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 2, sender: "ai", text: "👾 Unable to contact AI." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    const parent = document.getElementById(`msg-${id}`);
    if (parent) {
      const tooltip = document.createElement("div");
      tooltip.innerText = "Copied!";
      tooltip.className =
        "absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-90";
      parent.appendChild(tooltip);
      setTimeout(() => parent.removeChild(tooltip), 1000);
    }
  };

  // helper → split plain text + code blocks
  const renderMessage = (msg: Message) => {
    if (!msg.text.includes("```")) return <>{msg.text}</>;

    const parts = msg.text.split(/```/); // split by code fences
    return parts.map((part, i) => {
      // odd index → code block
      if (i % 2 === 1) {
        const lines = part.split("\n");
        const lang = lines[0].trim() || "javascript";
        const code = lines.slice(1).join("\n");
        return (
          <SyntaxHighlighter
            key={i}
            language={lang}
            style={dark}
            wrapLines
            showLineNumbers
            className="rounded-md my-2"
          >
            {code}
          </SyntaxHighlighter>
        );
      }
      return (
        <span key={i} className="block whitespace-pre-wrap">
          {part}
        </span>
      );
    });
  };

  return (
    <div className="flex flex-col h-[80vh] md:h-[85vh] border rounded-lg shadow-lg bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-gray-100">
        <div className="flex items-center gap-2">
          <img src={logo} alt="ERA Logo" className="w-10 h-10 object-contain" />
          <div className="flex flex-col">
            <span className="font-bold text-gray-800 text-lg">ERA AI</span>
            <span className="text-xs text-gray-500">Ask anything</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 p-4 space-y-4 overflow-y-auto bg-gray-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            id={`msg-${msg.id}`}
            className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`inline-block px-4 py-2 rounded-2xl shadow break-words whitespace-pre-wrap w-fit min-w-[120px] max-w-[76%] ${
                msg.sender === "user"
                  ? "bg-gray-800 text-white rounded-br-none"
                  : "bg-gray-100 text-gray-800 rounded-bl-none"
              }`}
            >
              {editingId === msg.id ? (
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="border-b border-gray-400 focus:outline-none bg-transparent w-full"
                  autoFocus
                />
              ) : (
                renderMessage(msg)
              )}
            </div>

            {/* Controls */}
            {editingId === msg.id ? (
              <div className="flex items-center gap-2 mt-1">
                <button
                  className="flex items-center justify-center p-2 border border-blue-400 rounded-full hover:bg-blue-100 transition"
                  onClick={() => sendMessage(input, msg.id)}
                >
                  <FontAwesomeIcon icon={faPaperPlane} className="text-sm" />
                </button>
                <button
                  className="flex items-center justify-center p-2 border border-red-400 rounded-full hover:bg-red-100 transition"
                  onClick={() => {
                    setEditingId(null);
                    setInput("");
                  }}
                >
                  <FontAwesomeIcon icon={faTimes} className="text-sm" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-1 text-[12px]">
                {msg.sender === "user" && (
                  <button
                    className="flex items-center justify-center p-2 border border-gray-300 rounded-full hover:border-blue-400 hover:text-blue-500 transition"
                    onClick={() => {
                      setEditingId(msg.id);
                      setInput(msg.text);
                    }}
                  >
                    <FontAwesomeIcon icon={faEdit} className="text-sm" />
                  </button>
                )}
                <button
                  className="flex items-center justify-center p-2 border border-gray-300 rounded-full hover:border-green-400 hover:text-green-500 transition relative"
                  onClick={() => handleCopy(msg.text, msg.id)}
                >
                  <FontAwesomeIcon icon={faCopy} className="text-sm" />
                </button>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="self-start">
            <div className="inline-block px-4 py-2 rounded-2xl bg-gray-100 text-gray-600 animate-pulse">
              ERA is typing...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-5 py-4 border-t bg-gray-100">
        <div className="flex gap-3 items-center max-w-full mx-auto">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !editingId) sendMessage();
            }}
            placeholder="Type your cosmic message..."
            className="flex-1 rounded-full border border-gray-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
          <button
            onClick={() => {
              if (editingId) sendMessage(input, editingId);
              else sendMessage();
            }}
            className="px-4 py-3 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition"
          >
            <FontAwesomeIcon icon={faPaperPlane} />
          </button>
        </div>
        <div className="mt-2 text-xs text-gray-500 text-center">
          AI may produce inaccurate info about people, places, or facts.
        </div>
      </div>
    </div>
  );
};

export default Chat;