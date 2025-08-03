# Academic Content Simplifier

An AI-powered application that simplifies complex academic content using Google's Gemini 2.0 Flash API. The application allows users to upload documents (PDF, DOCX, TXT) and get simplified versions in their preferred language.

## Features

- Document upload support for PDF, DOCX, and TXT files
- AI-powered content simplification using Gemini 2.0 Flash
- Multi-language support
- Clean and intuitive user interface
- Real-time processing status updates

## Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn
- Google Gemini API key

## Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a virtual environment (recommended):
   ```bash
   # On Windows
   python -m venv venv
   .\venv\Scripts\activate
   
   # On macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Add your Google Gemini API key to the `.env` file

5. Run the backend server:
   ```bash
   uvicorn main:app --reload
   ```

   The API will be available at `http://localhost:8000`

## Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

   The application will be available at `http://localhost:3000`

## Environment Variables

### Backend (`.env`)

```
GEMINI_API_KEY=your_gemini_api_key_here
HOST=0.0.0.0
PORT=8000
DEBUG=True
```

## API Endpoints

- `POST /api/upload/` - Upload and process a document
- `POST /api/process-text/` - Process plain text for simplification
- `GET /api/health` - Health check endpoint

## Project Structure

```
.
├── backend/                 # FastAPI backend
│   ├── main.py             # Main application file
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables
├── frontend/               # React frontend
│   ├── public/
│   └── src/
│       ├── components/     # React components
│       ├── lib/           # API services and utilities
│       └── ...
└── README.md              # This file
```

## Troubleshooting

- **CORS Issues**: Ensure the frontend URL is included in the CORS origins in the backend
- **API Key Errors**: Verify your Google Gemini API key is correctly set in the `.env` file
- **File Upload Issues**: Check file size limits and supported file types

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
