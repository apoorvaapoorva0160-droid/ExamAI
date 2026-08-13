import { FaFilePdf, FaUpload, FaTrash } from "react-icons/fa";

function Sidebar({ uploadFile, setFile, file, clearChat }) {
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

        <h3>Uploaded PDF</h3>

        {file ? (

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