import { FaPaperPlane } from "react-icons/fa";

function MessageInput({ query, setQuery, askQuestion }) {

    const handleKeyDown = (e) => {

        if (e.key === "Enter") {

            askQuestion();

        }

    };

    return (

        <div className="message-box">

            <input

                value={query}

                onChange={(e) => setQuery(e.target.value)}

                onKeyDown={handleKeyDown}

                placeholder="Ask anything from your PDF..."

            />

            <button

                onClick={askQuestion}

            >

                <FaPaperPlane />

            </button>

        </div>

    );

}

export default MessageInput;