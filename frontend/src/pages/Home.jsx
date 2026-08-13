import { useState } from "react";

import api from "../services/api";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import MessageInput from "../components/MessageInput";
import Header from "../components/Header";

import "../styles/app.css";


function Home() {

  const [file, setFile] = useState(null);

  const [query, setQuery] = useState("");

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);


  // =========================
  // Clear Chat
  // =========================

  const clearChat = async () => {

    try {

      await api.post("/clear-chat");

      setMessages([]);

      setQuery("");

    } catch (error) {

      console.error(
        "Failed to clear chat:",
        error
      );

      alert("Could not clear chat.");

    }
  };


  // =========================
  // Upload PDF
  // =========================

  const uploadFile = async () => {

    if (!file) {

      alert("Select PDF");

      return;
    }


    const formData = new FormData();

    formData.append(
      "file",
      file
    );


    try {

      const response = await api.post(
        "/upload",
        formData
      );

      alert(
        response.data.message
      );

    } catch (err) {

      console.error(
        "Upload error:",
        err
      );

      alert(
        "Upload Failed"
      );
    }
  };


  // =========================
  // Ask Question
  // =========================

  const askQuestion = async () => {

    if (!query.trim()) {

      return;
    }


    const q = query;


    // Add user question
    setMessages(prev => [

      ...prev,

      {
        sender: "user",
        text: q
      }

    ]);


    setQuery("");

    setLoading(true);


    try {

      const response = await api.post(
        "/ask",
        {
          question: q
        }
      );


      // Add AI answer
      setMessages(prev => [

        ...prev,

        {
          sender: "ai",
          text: response.data.answer
        }

      ]);

    } catch (error) {

      console.error(
        "Question error:",
        error
      );


      setMessages(prev => [

        ...prev,

        {
          sender: "ai",
          text: "Something went wrong."
        }

      ]);

    }


    setLoading(false);
  };


  // =========================
  // UI
  // =========================

  return (

    <div className="container">

      <Sidebar
        uploadFile={uploadFile}
        setFile={setFile}
        file={file}
        clearChat={clearChat}
      />


      <div className="main">

        <Header
          clearChat={clearChat}
        />


        <ChatWindow
          messages={messages}
          loading={loading}
        />


        <MessageInput
          query={query}
          setQuery={setQuery}
          askQuestion={askQuestion}
        />

      </div>

    </div>
  );
}


export default Home;