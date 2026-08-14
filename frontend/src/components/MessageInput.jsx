import { FaPaperPlane } from "react-icons/fa";

const MARK_OPTIONS = [
  { label: "Auto", value: null },
  { label: "2M", value: 2 },
  { label: "5M", value: 5 },
  { label: "8M", value: 8 },
  { label: "10M", value: 10 },
  { label: "Summary", value: "summary" },
];

function MessageInput({
  query,
  setQuery,
  askQuestion,
  selectedMarks,
  setSelectedMarks,
}) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      askQuestion();
    }
  };

  return (
    <div className="message-box-wrapper">
      <div className="exam-mode-bar">
        <span className="marks-label">Exam Mode:</span>
        <div className="marks-pills">
          {MARK_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              className={`marks-pill ${selectedMarks === opt.value ? "active" : ""}`}
              onClick={() => setSelectedMarks?.(opt.value)}
              title={
                opt.value === "summary"
                  ? "Full Document Summary Mode"
                  : opt.value
                  ? `${opt.value} Marks Answer Structure`
                  : "Default RAG Answer"
              }
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="message-box">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            selectedMarks === "summary"
              ? "Press Send or Enter for full document summary..."
              : "Ask anything from your PDF..."
          }
        />

        <button
          type="button"
          onClick={askQuestion}
          aria-label="Send question"
        >
          <FaPaperPlane />
        </button>
      </div>
    </div>
  );
}

export default MessageInput;