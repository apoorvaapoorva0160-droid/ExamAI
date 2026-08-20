import { useState, useEffect } from "react";

import api from "../services/api";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import MessageInput from "../components/MessageInput";
import Header from "../components/Header";

import "../styles/app.css";


function Home() {

  const [file, setFile] = useState(null);

  const [documents, setDocuments] = useState([]);

  const [activeDocumentId, setActiveDocumentId] = useState(null);

  const [selectedMarks, setSelectedMarks] = useState(null);

  const [query, setQuery] = useState("");

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);


  // =========================
  // Load Documents
  // =========================

  useEffect(() => {

    const loadDocuments = async () => {

      try {

        const response = await api.get("/documents");

        const fetched = response.data.documents || [];

        setDocuments(
          fetched.map(({ doc_id, filename }) => ({
            doc_id,
            filename,
          }))
        );

        if (fetched.length > 0) {
          setActiveDocumentId((current) => (
            current ?? fetched[0].doc_id
          ));
        }

      } catch (error) {

        console.error(
          "Failed to load documents:",
          error
        );

      }
    };

    loadDocuments();

  }, []);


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

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Could not clear chat. Please try again.",
        },
      ]);

    }
  };


  // =========================
  // Upload PDF
  // =========================

  const uploadFile = async () => {

    if (!file) {

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Please select a PDF file first.",
        },
      ]);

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

      const { doc_id, filename } = response.data;

      setDocuments((prev) => {
        if (prev.some((doc) => doc.doc_id === doc_id)) {
          return prev;
        }

        return [
          ...prev,
          { doc_id, filename },
        ];
      });

      setActiveDocumentId(doc_id);
      setFile(null);

    } catch (err) {

      console.error(
        "Upload error:",
        err
      );

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "We couldn't process this PDF. Please check the file and try again.",
        },
      ]);
    }
  };


  // =========================
  // Ask Question
  // =========================

  const askQuestion = async () => {

    // A. Check if any PDF is available
    if (!activeDocumentId && documents.length === 0) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Please upload a PDF first.",
        },
      ]);
      return;
    }

    // B. Check for empty question when not in summary mode
    const trimmedQuery = query.trim();
    if (!trimmedQuery && selectedMarks !== "summary") {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Please enter a question.",
        },
      ]);
      return;
    }

    const q = trimmedQuery || "Summarize this PDF";


    // Add user question
    setMessages((prev) => [

      ...prev,

      {
        sender: "user",
        text: q,
      },

    ]);


    setQuery("");

    setLoading(true);


    try {

      const requestBody = {
        question: q,
      };

      if (activeDocumentId) {
        requestBody.doc_id = activeDocumentId;
      }

      if (selectedMarks === "summary") {
        requestBody.mode = "summary";
      } else if (selectedMarks !== null) {
        requestBody.marks = selectedMarks;
      }

      const response = await api.post(
        "/ask",
        requestBody
      );

      const answer = response.data?.answer;

      if (typeof answer === "string") {

        // E. Selected PDF not found on server
        if (
          answer.includes("Selected PDF not found") ||
          answer.includes("Please select a PDF")
        ) {
          setMessages((prev) => [
            ...prev,
            {
              sender: "ai",
              text: "This PDF is no longer available. Please select another PDF.",
            },
          ]);
          return;
        }

        // A. No PDF uploaded
        if (answer.includes("Please upload a PDF first")) {
          setMessages((prev) => [
            ...prev,
            {
              sender: "ai",
              text: "Please upload a PDF first.",
            },
          ]);
          return;
        }

        // D. Ollama unavailable
        if (
          answer.startsWith("⚠️") &&
          (answer.toLowerCase().includes("cannot connect to ollama") ||
            answer.toLowerCase().includes("could not connect") ||
            answer.toLowerCase().includes("ollama model missing"))
        ) {
          setMessages((prev) => [
            ...prev,
            {
              sender: "ai",
              text: "ExamAI couldn't connect to the AI model. Please make sure Ollama is running and try again.",
            },
          ]);
          return;
        }
      }

      // Add AI answer
      setMessages((prev) => [

        ...prev,

        {
          sender: "ai",
          text: answer || "Something went wrong.",
        },

      ]);

    } catch (error) {

      console.error(
        "Question error:",
        error
      );

      const status = error.response?.status;
      const detail = error.response?.data?.detail;

      let friendlyMessage = "Something went wrong. Please try again.";

      // E. Selected PDF not found (404)
      if (status === 404) {
        friendlyMessage =
          "This PDF is no longer available. Please select another PDF.";
      }
      // F. Summary generation failure
      else if (selectedMarks === "summary") {
        if (
          status === 400 &&
          typeof detail === "string" &&
          detail.toLowerCase().includes("select a pdf")
        ) {
          friendlyMessage = "Please upload a PDF first.";
        } else {
          friendlyMessage = "We couldn't generate the summary. Please try again.";
        }
      }
      // A. No PDF selected validation (400)
      else if (
        status === 400 &&
        typeof detail === "string" &&
        detail.toLowerCase().includes("select a pdf")
      ) {
        friendlyMessage = "Please upload a PDF first.";
      }
      // Network / Connection Error
      else if (
        !error.response ||
        error.code === "ERR_NETWORK" ||
        error.message?.includes("Network Error")
      ) {
        friendlyMessage =
          "ExamAI couldn't connect to the server. Please check your connection and try again.";
      }
      // D. Server / AI error (500)
      else if (status >= 500) {
        friendlyMessage =
          "ExamAI couldn't connect to the AI model. Please make sure Ollama is running and try again.";
      }

      setMessages((prev) => [

        ...prev,

        {
          sender: "ai",
          text: friendlyMessage,
        },

      ]);

    } finally {

      setLoading(false);

    }
  };


  // =========================
  // Delete Document
  // =========================

  const deleteDocument = async (docId, filename) => {
    if (!docId) {
      return;
    }

    const isConfirmed = window.confirm(
      `Are you sure you want to delete "${filename || "this document"}"?`
    );

    if (!isConfirmed) {
      return;
    }

    try {
      await api.delete(`/documents/${docId}`);

      const remaining = documents.filter((doc) => doc.doc_id !== docId);
      setDocuments(remaining);

      if (activeDocumentId === docId) {
        setActiveDocumentId(remaining.length > 0 ? remaining[0].doc_id : null);
      }
    } catch (error) {
      console.error(
        "Failed to delete document:",
        error
      );

      const friendlyMsg =
        error.response?.status === 404
          ? "This PDF is no longer available. Please select another PDF."
          : "We couldn't delete this document. Please try again.";

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: friendlyMsg,
        },
      ]);
    }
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
        documents={documents}
        activeDocumentId={activeDocumentId}
        onSelectDocument={setActiveDocumentId}
        onDeleteDocument={deleteDocument}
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
          selectedMarks={selectedMarks}
          setSelectedMarks={setSelectedMarks}
        />

      </div>

    </div>
  );
}


export default Home;