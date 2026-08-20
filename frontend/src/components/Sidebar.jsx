import { FaFilePdf, FaUpload, FaTrash } from "react-icons/fa";

function Sidebar({
  uploadFile,
  setFile,
  file,
  clearChat,
  documents,
  activeDocumentId,
  onSelectDocument,
  onDeleteDocument,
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
          title={file ? file.name : "Choose PDF"}
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {file ? file.name : "Choose PDF"}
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
              <div
                key={doc.doc_id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  marginTop: "12px",
                  padding: "8px 10px",
                  border: doc.doc_id === activeDocumentId
                    ? "2px solid #3b82f6"
                    : "2px solid transparent",
                  borderRadius: "10px",
                  background: doc.doc_id === activeDocumentId
                    ? "#1e293b"
                    : "transparent",
                  transition: "background 0.2s, border-color 0.2s",
                }}
              >
                <button
                  type="button"
                  className="pdf-name"
                  onClick={() => onSelectDocument(doc.doc_id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    background: "transparent",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                    flex: 1,
                    minWidth: 0,
                    margin: 0,
                    padding: 0,
                    outline: "none",
                  }}
                >
                  <FaFilePdf
                    color="#ff5555"
                    style={{ flexShrink: 0 }}
                  />

                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      fontSize: "14px",
                    }}
                    title={doc.filename}
                  >
                    {doc.filename}
                  </span>
                </button>

                {!doc.doc_id?.startsWith("legacy:") && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteDocument?.(doc.doc_id, doc.filename);
                    }}
                    title={`Delete ${doc.filename}`}
                    aria-label={`Delete ${doc.filename}`}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#94a3b8",
                      cursor: "pointer",
                      padding: "6px",
                      borderRadius: "6px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transition: "color 0.2s, background 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#ef4444";
                      e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#94a3b8";
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <FaTrash size={13} />
                  </button>
                )}
              </div>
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
