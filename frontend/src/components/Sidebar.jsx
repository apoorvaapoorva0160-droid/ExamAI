import { FaFilePdf, FaUpload, FaTrash } from "react-icons/fa";

function Sidebar({
  uploadFile,
  setFile,
  file,
  clearChat,
  documents,
  activeDocumentId,
  onSelectDocument,
}) {
  return (
    <div className="sidebar">

      <div>

        <h1 className="logo">
          📚 ExamAI
        </h1>

        <p className="subtitle">
          Offline AI Study Assistant
        </p>

      </div>

      <div className="upload-section">

        <input
          type="file"
          id="pdf"
          hidden
          accept=".pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <label
          htmlFor="pdf"
          className="choose-btn"
        >
          Choose PDF
        </label>

        <button
          className="upload-btn"
          onClick={uploadFile}
        >
          <FaUpload />
          Upload
        </button>

      </div>

      <div className="pdf-card">

        <h3>Uploaded PDFs</h3>

        <div className="pdf-list">

          {documents.length > 0 ? (

            documents.map((doc) => (
              <button
                key={doc.doc_id}
                type="button"
                className="pdf-name"
                onClick={() => onSelectDocument(doc.doc_id)}
                style={{
                  width: "100%",
                  marginTop: "15px",
                  padding: "10px 12px",
                  border: doc.doc_id === activeDocumentId
                    ? "2px solid #3b82f6"
                    : "2px solid transparent",
                  borderRadius: "10px",
                  background: doc.doc_id === activeDocumentId
                    ? "#1e293b"
                    : "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <FaFilePdf
                  color="#ff5555"
                />

                <span>
                  {doc.filename}
                </span>

              </button>
            ))

          ) : file ? (

            <div className="pdf-name">

              <FaFilePdf
                color="#ff5555"
              />

              <span>
                {file.name}
              </span>

            </div>

          ) : (

            <p>No PDF uploaded</p>

          )}

        </div>

      </div>

      <div className="bottom-buttons">

        <button
          className="clear-btn"
          onClick={clearChat}
        >

          <FaTrash />

          Clear Chat

        </button>

      </div>

    </div>
  );
}

export default Sidebar;
