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

    const trimmedQuery = query.trim();
    if (!trimmedQuery && selectedMarks !== "summary") {
      return;
    }

    const q = trimmedQuery || "Summarize this PDF";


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

      const errorMessage = error.response?.data?.detail || "Something went wrong.";

      setMessages(prev => [

        ...prev,

        {
          sender: "ai",
          text: errorMessage
        }

      ]);

    }


    setLoading(false);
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

      alert(
        error.response?.data?.detail || "Failed to delete document."
      );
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