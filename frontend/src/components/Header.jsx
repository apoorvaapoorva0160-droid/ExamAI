import { FaRobot, FaMoon, FaPlus } from "react-icons/fa";

function Header({ clearChat }) {
  return (
    <div className="header">

      <div className="header-left">

        <FaRobot className="header-icon" />

        <h2>ExamAI</h2>

      </div>

      <div className="header-right">

        <button
          className="header-btn"
          onClick={clearChat}
        >

          <FaPlus />

          New Chat

        </button>

        <button className="header-btn">

          <FaMoon />

        </button>

        <button
          className="header-btn danger"
          onClick={clearChat}
        >
          Clear
        </button>

      </div>

    </div>
  );
}

export default Header;