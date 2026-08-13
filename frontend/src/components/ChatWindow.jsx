import ReactMarkdown from "react-markdown";
import TypingIndicator from "./TypingIndicator";

function ChatWindow({ messages, loading }) {

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <div className="chat-window">

      {messages.length === 0 && (
        <div className="welcome">
          <h1>🤖 Welcome to ExamAI</h1>
          <p>Upload your PDF and ask anything.</p>
        </div>
      )}

      {messages.map((msg, index) => (
        <div
          key={index}
          className={
            msg.sender === "user"
              ? "message-row user-row"
              : "message-row ai-row"
          }
        >

          <div className="avatar">
            {msg.sender === "user" ? "👤" : "🤖"}
          </div>

          <div
            className={
              msg.sender === "user"
                ? "bubble user-bubble"
                : "bubble ai-bubble"
            }
          >

            {msg.sender === "user" ? (
              <p>{msg.text}</p>
            ) : (

              <ReactMarkdown
                components={{
                  pre({ children }) {

                    let code = "";

                    if (
                      children &&
                      children.props &&
                      typeof children.props.children === "string"
                    ) {
                      code = children.props.children;
                    }

                    return (
                      <div className="code-container">

                        <div className="code-header">
                          <span>Python</span>

                          <button
                            className="copy-code-btn"
                            onClick={() => copyCode(code)}
                          >
                            📋 Copy
                          </button>
                        </div>

                        <pre>
                          {children}
                        </pre>

                      </div>
                    );
                  }
                }}
              >
                {msg.text}
              </ReactMarkdown>

            )}

          </div>

        </div>
      ))}

      {loading && (
        <div className="message-row ai-row">

          <div className="avatar">
            🤖
          </div>

          <div className="bubble ai-bubble">
            <TypingIndicator />
          </div>

        </div>
      )}

    </div>
  );
}

export default ChatWindow;