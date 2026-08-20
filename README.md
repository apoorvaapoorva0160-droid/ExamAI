\# ExamAI



\### Offline AI Study Assistant for PDF-Based Learning



ExamAI is a locally running AI study assistant that lets students upload their study PDFs and ask questions about the content.



It uses \*\*Ollama\*\* to run the AI model locally and \*\*ChromaDB\*\* for document retrieval, so your study documents can stay on your own computer instead of being sent to a cloud AI API.



\---



\## ✨ Features



\* 📚 Upload and search study PDFs

\* 🤖 Ask questions about your uploaded notes

\* 🔎 Retrieval-augmented generation (RAG)

\* 🧠 Local AI inference using Ollama

\* 💾 Persistent document storage with ChromaDB

\* 📝 Context-aware conversations

\* 🎯 Answers grounded in your uploaded study material

\* 🌐 React + Vite frontend

\* ⚡ FastAPI backend

\* 🔒 Designed to run locally on your computer



\---



\## 🏗️ Architecture



```text

&#x20;                   ┌─────────────────────┐

&#x20;                   │      ExamAI UI      │

&#x20;                   │   React + Vite      │

&#x20;                   └──────────┬──────────┘

&#x20;                              │

&#x20;                              ▼

&#x20;                   ┌─────────────────────┐

&#x20;                   │     FastAPI API     │

&#x20;                   │      Backend        │

&#x20;                   └──────────┬──────────┘

&#x20;                              │

&#x20;                ┌─────────────┴─────────────┐

&#x20;                ▼                           ▼

&#x20;       ┌─────────────────┐        ┌─────────────────┐

&#x20;       │    ChromaDB     │        │     Ollama      │

&#x20;       │ Document/RAG    │        │ Local AI Model  │

&#x20;       └─────────────────┘        └─────────────────┘

```



\### Technology Stack



| Component       | Technology            |

| --------------- | --------------------- |

| Frontend        | React + Vite          |

| Backend         | Python + FastAPI      |

| AI              | Ollama                |

| Vector Database | ChromaDB              |

| Embeddings      | Sentence Transformers |

| PDF Processing  | PyMuPDF               |



\---



\## 💻 Requirements



ExamAI currently targets \*\*Windows\*\*.



Before running ExamAI, install:



\* Python 3.10+

\* Node.js

\* Ollama



The setup script will check whether these dependencies are available.



\---



\## 🚀 Quick Start



\### 1. Download ExamAI



Clone the repository:



```bash

git clone https://github.com/apoorvaapoorva0160-droid/ExamAI.git

cd ExamAI

```



Or download the repository as a ZIP from GitHub and extract it.



\### 2. Run setup



On Windows, double-click:



```text

setup.bat

```



The setup script will:



\* Check Python

\* Check Node.js and npm

\* Check Ollama

\* Create the Python virtual environment

\* Install backend dependencies

\* Install frontend dependencies

\* Check/download the required Ollama model



\### 3. Start ExamAI



After setup completes, double-click:



```text

start.bat

```



ExamAI will start the backend and frontend and open the application in your browser.



\---



\## 🔒 Privacy \& Local Processing



ExamAI is designed around local processing.



Your uploaded study documents are processed by the application running on your own computer, and the AI model is run locally through Ollama.



ExamAI does not require an OpenAI or other cloud AI API key for its core AI functionality.



> Local processing does not automatically guarantee complete privacy or security. Your computer, installed software, and network configuration still determine the overall security of your system.



\---



\## 📖 How to Use



1\. Start ExamAI.

2\. Upload a study PDF.

3\. Wait for the document to be processed.

4\. Ask a question about the uploaded material.

5\. ExamAI retrieves relevant sections and generates an answer using the local AI model.

6\. Continue asking follow-up questions when needed.



For best results, use clear, text-based study material and ask questions related to the uploaded documents.



\---



\## 📁 Project Structure



```text

ExamAI/

│

├── backend/

│   ├── routes/

│   │   ├── ask.py

│   │   ├── documents.py

│   │   └── upload.py

│   │

│   ├── services/

│   │   ├── ai.py

│   │   ├── embeddings.py

│   │   └── pdf\_reader.py

│   │

│   ├── main.py

│   └── requirements.txt

│

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── pages/

│   │   ├── services/

│   │   ├── App.jsx

│   │   └── main.jsx

│   │

│   ├── package.json

│   └── vite.config.js

│

├── setup.bat

├── start.bat

├── .gitignore

└── README.md

```



\---



\## 🛠️ Manual Development Setup



If you prefer to run the components manually:



\### Backend



```bash

cd backend

python -m venv venv

```



Windows:



```bash

venv\\Scripts\\activate

```



Install dependencies:



```bash

pip install -r requirements.txt

```



Start FastAPI:



```bash

python -m uvicorn main:app --reload

```



\### Frontend



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



The frontend will normally be available at:



```text

http://localhost:5173

```



\---



\## 🤖 Ollama



ExamAI uses Ollama for local AI inference.



Make sure Ollama is installed and running before using the application.



The default configuration expects the model:



```text

gemma3:1b

```



You can check installed models with:



```bash

ollama list

```



If the model is not installed:



```bash

ollama pull gemma3:1b

```



\---



\## ⚠️ Troubleshooting



\### `python` is not recognized



Install Python and make sure \*\*Add Python to PATH\*\* is enabled during installation.



\### `node` or `npm` is not recognized



Install Node.js and restart your terminal.



\### `ollama` is not recognized



Install Ollama and make sure the Ollama application/service is running.



\### `setup.bat` does not work



Open the file in a text editor and review the commands, then run it from a PowerShell or Command Prompt window to see the full error message.



\### The browser opens but the application does not load



Make sure both the FastAPI backend and Vite frontend terminals are running.



\---



\## 🔐 Windows Launcher Safety



`setup.bat` and `start.bat` are Windows launcher scripts used to install dependencies and start ExamAI.



They do not require administrator privileges.



If you are downloading ExamAI from an unfamiliar source, you can inspect the `.bat` files in a text editor before executing them.



\---



\## 🎯 Project Goal



ExamAI was created to explore how local AI, document retrieval, and modern web technologies can be combined into a practical study assistant.



The goal is to make studying from personal notes more interactive while keeping the AI processing primarily on the user's own machine.



\---



\## 📌 Project Status



ExamAI is an actively developed project.



Features and implementation details may change as the project evolves.



\---



\## 👨‍💻 Built With



\* Python

\* FastAPI

\* React

\* Vite

\* Ollama

\* ChromaDB

\* Sentence Transformers

\* PyMuPDF



\---



\## ⭐ Support



If you find ExamAI interesting, consider giving the repository a ⭐ on GitHub.



Feedback, suggestions, and constructive discussions are welcome.



