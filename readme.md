# AI Interview Platform

A full-stack AI-powered interview platform where candidates can register, take Technical, HR, and Behavioral interviews, complete proctored interview sessions, record and upload their interviews, and receive AI-generated performance analytics.

## Features

- **Candidate authentication**
  - Candidate signup
  - Candidate login
  - Current-user authentication
  - JWT-based authentication
- **Candidate profile management**
  - Update full name
  - Update phone number
  - Update resume
  - Retrieve resume
- **Interview types**
  - Technical
  - HR
  - Behavioral
- Dynamic interview questions
- Answer submission and response tracking
- Camera and microphone permission checks
- **Browser-based interview proctoring**
  - Proctoring violation detection
  - Proctoring session management
  - Cheating-risk calculation
- **Video recording & upload**
  - Full interview session video recording
  - Chunk-based video upload to Amazon S3
  - Presigned S3 upload URLs
  - Automatic video chunk merging using FFmpeg
  - Final MP4 video storage in S3
- **AI-generated interview analytics**
  - Technical score
  - Communication score
  - Confidence score
  - Overall score
  - Feedback
  - Strengths
  - Improvements
  - Overall assessment
- Interview history
- Analytics dashboard
- Aptitude assessment module
- Technical assessment module
- Candidate settings/profile page

## Project Structure

```text
internship_july_2026/
├── project_backend/
│   ├── app/
│   │   ├── core/
│   │   ├── features/
│   │   │   ├── analytics/
│   │   │   ├── aptitude/
│   │   │   ├── auth/
│   │   │   ├── candidates/
│   │   │   ├── interviews/
│   │   │   ├── proctoring/
│   │   │   ├── technical/
│   │   │   └── video/
│   │   └── main.py
│   ├── db/
│   ├── scripts/
│   ├── requirements.txt
│   └── .env
│
└── project_frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── features/
    │   │   ├── analytics/
    │   │   ├── auth/
    │   │   ├── interviews/
    │   │   ├── proctoring/
    │   │   └── video/
    │   └── routes/
    ├── package.json
    └── .env
```

## Prerequisites

Install the following before setting up the project:

- Python 3.10+
- Node.js
- PostgreSQL
- pgAdmin 4
- Git
- FFmpeg
- AWS S3 bucket
- AWS IAM credentials
- Gemini API key

## Database Setup

### 1. Create the database

Open pgAdmin and create:

```sql
CREATE DATABASE ai_interview_db;
```

Connect to `ai_interview_db` before running the remaining SQL commands.

### 2. Create enum types

```sql
CREATE TYPE interviewtype AS ENUM (
    'TECHNICAL',
    'HR',
    'BEHAVIORAL'
);

CREATE TYPE interviewstatus AS ENUM (
    'IN_PROGRESS',
    'COMPLETED',
    'ABANDONED'
);

CREATE TYPE difficulty AS ENUM (
    'EASY',
    'MEDIUM',
    'HARD'
);

CREATE TYPE upload_status AS ENUM (
    'PENDING',
    'UPLOADING',
    'COMPLETED',
    'FAILED'
);

CREATE TYPE merge_status AS ENUM (
    'PENDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED'
);
```

> **Note:** If PostgreSQL uses different casing for enum type names in your environment, make sure the names match the SQLAlchemy configuration.

### 3. Create core tables

**`candidates`**
```sql
CREATE TABLE candidates (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    resume_s3_key VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**`interviews`**
```sql
CREATE TABLE interviews (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER NOT NULL,
    interview_type interviewtype NOT NULL,
    job_role VARCHAR(255) NOT NULL,
    status interviewstatus NOT NULL DEFAULT 'IN_PROGRESS',
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at TIMESTAMPTZ,
    duration_seconds INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_interview_candidate
        FOREIGN KEY (candidate_id)
        REFERENCES candidates(id)
);
```

**`interview_questions`**
```sql
CREATE TABLE interview_questions (
    id SERIAL PRIMARY KEY,
    interview_id INTEGER NOT NULL,
    question_number INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    question_type interviewtype NOT NULL,
    difficulty difficulty NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_question_interview
        FOREIGN KEY (interview_id)
        REFERENCES interviews(id),

    CONSTRAINT uq_interview_question_number
        UNIQUE (interview_id, question_number)
);
```

**`interview_responses`**
```sql
CREATE TABLE interview_responses (
    id SERIAL PRIMARY KEY,
    interview_question_id INTEGER NOT NULL,
    answer_text TEXT,
    time_taken_seconds INTEGER,
    is_skipped BOOLEAN NOT NULL DEFAULT FALSE,
    score NUMERIC(5, 2),
    feedback TEXT,
    strengths TEXT,
    improvements TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_response_question
        FOREIGN KEY (interview_question_id)
        REFERENCES interview_questions(id)
);
```

**`interview_analytics`**
```sql
CREATE TABLE interview_analytics (
    id SERIAL PRIMARY KEY,
    interview_id INTEGER NOT NULL UNIQUE,
    technical_score NUMERIC(5, 2) NOT NULL,
    communication_score NUMERIC(5, 2) NOT NULL,
    confidence_score NUMERIC(5, 2) NOT NULL,
    overall_score NUMERIC(5, 2) NOT NULL,
    feedback TEXT NOT NULL,
    strengths JSON NOT NULL DEFAULT '[]'::json,
    improvements JSON NOT NULL DEFAULT '[]'::json,
    overall_assessment TEXT NOT NULL,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_analytics_interview
        FOREIGN KEY (interview_id)
        REFERENCES interviews(id)
);
```

**`video_recordings`**
```sql
CREATE TABLE video_recordings (
    id SERIAL PRIMARY KEY,
    interview_id INTEGER NOT NULL UNIQUE,
    candidate_id INTEGER NOT NULL,
    video_s3_key VARCHAR,
    duration_seconds INTEGER,
    file_size_bytes BIGINT,
    format VARCHAR(20),
    total_chunks INTEGER,
    upload_status upload_status NOT NULL DEFAULT 'PENDING',
    merge_status merge_status NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    uploaded_at TIMESTAMPTZ,

    CONSTRAINT fk_recording_interview
        FOREIGN KEY (interview_id)
        REFERENCES interviews(id),

    CONSTRAINT fk_recording_candidate
        FOREIGN KEY (candidate_id)
        REFERENCES candidates(id)
);
```

**`video_chunks`**
```sql
CREATE TABLE video_chunks (
    id SERIAL PRIMARY KEY,
    recording_id INTEGER NOT NULL,
    chunk_number INTEGER NOT NULL,
    chunk_s3_key VARCHAR NOT NULL,
    duration_seconds INTEGER,
    file_size_bytes BIGINT,
    upload_status upload_status NOT NULL DEFAULT 'PENDING',
    uploaded_at TIMESTAMPTZ,

    CONSTRAINT fk_chunk_recording
        FOREIGN KEY (recording_id)
        REFERENCES video_recordings(id)
);
```

### 4. Proctoring tables

The project contains a dedicated proctoring module for:

- Proctoring sessions
- Proctoring status
- Violation tracking
- Cheating-risk calculation
- Violation aggregation

The corresponding SQLAlchemy models are located at:

```text
project_backend/app/features/proctoring/models/
```

Any database migration or SQL setup required for the proctoring tables should be executed before using the proctoring functionality.

### 5. Aptitude and Technical assessment tables

Run the existing SQL files in `project_backend/db/`:

- `01_candidates.sql`
- `02_aptitude_assessment`
- `03_technical_assessment`
- `migrate_technical_technology_enum.sql`

## Backend Setup

Go to the backend:

```bash
cd project_backend
```

Create the Python virtual environment:

```bash
py -3.13 -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### Backend Environment Variables

Create a `.env` file inside `project_backend`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ai_interview_db
DB_USER=postgres
DB_PASSWORD=

SECRET_KEY=

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
AWS_S3_BUCKET_NAME=

GEMINI_API_KEY=
```

### AWS S3

Amazon S3 is used for:

- Candidate resume storage
- Interview video chunk storage
- Final merged interview video storage

The configured IAM user must have the required permissions for the configured S3 bucket.

### Gemini API

The Gemini API is used by the analytics module to generate interview performance analysis and feedback.

### FFmpeg Setup

FFmpeg is required to merge uploaded video chunks into the final MP4 recording.

Verify that FFmpeg is available:

```bash
ffmpeg -version
```

If the command is not recognized, install FFmpeg and add it to the system PATH.

### Run the Backend

From `project_backend`:

```bash
uvicorn app.main:app --reload
```

- Backend API: `http://127.0.0.1:8000`
- Swagger documentation: `http://127.0.0.1:8000/docs`

## Frontend Setup

Open another terminal:

```bash
cd project_frontend
npm install
npm run dev
```

Configure the frontend `.env` with the backend API base URL. Example:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Authentication

### Signup

Candidates register using:

- Full name
- Email
- Phone
- Password
- Resume

The resume is uploaded as part of the signup request and stored through the backend/S3 flow.

**Signup endpoint:**
```
POST /auth/signup
```

### Login

Candidates log in using:

- Email
- Password

**Login endpoint:**
```
POST /auth/login
```

The frontend stores the authentication token and uses it for protected API requests.

### Current User

```
GET /auth/me
```

Used by the frontend to retrieve the currently authenticated candidate.

### Candidate Settings

Candidates can manage their profile from the Settings page.

**Update Profile**
```
PUT /auth/profile
```

Supported fields:

- Full name
- Phone
- Resume

The resume update is handled through the backend and S3.

**Get Resume**
```
GET /auth/resume
```

Returns the candidate's resume URL.

## Interview Flow

The complete interview flow is:

1. **Signup / Login** — Candidate creates an account or logs in.

2. **Interview Setup** — Candidate selects:
   - Job role
   - Interview type (Technical / HR / Behavioral)

3. **Device Check** — The application checks:
   - Camera permission
   - Microphone permission

   These are required before starting the interview.

4. **Proctoring** — The proctoring system monitors the interview session and records supported violations. The system can track relevant browser, camera, microphone, and face-detection events.

5. **Live Interview** — During the interview:
   - Questions are displayed
   - Candidate submits answers
   - Response data is stored
   - Interview timer runs
   - Video recording runs
   - Proctoring runs

6. **Video Recording** — The browser records the interview and splits the recording into chunks. Each chunk is uploaded to S3 using a presigned upload URL. The chunks are tracked in `video_recordings` and `video_chunks`.

7. **Complete Interview (recording)** — When the candidate finishes:
   ```
   PATCH /recordings/{recording_id}/complete
   ```
   The recording upload is completed and the merge process starts.

8. **Video Merge** — The backend:
   - Downloads video chunks from S3
   - Creates the FFmpeg input list
   - Merges the chunks
   - Converts the result to MP4
   - Uploads the final MP4 to S3
   - Updates the recording status
   - Deletes the individual chunks

   The final recording is stored using:
   ```
   recordings/{recording_id}/final.mp4
   ```

9. **Complete Interview** — The interview itself is marked as completed and its duration is calculated. The related active proctoring session is also marked as completed.

10. **Generate Analytics** — Gemini analyzes the completed interview and generates:
    - Technical score
    - Communication score
    - Confidence score
    - Overall score
    - Feedback
    - Strengths
    - Improvements
    - Overall assessment

11. **Analytics Dashboard** — The candidate can view the generated interview analytics.

12. **Interview History** — Candidates can access previous interviews and their generated analytics.

13. **Settings** — Candidates can update their profile information and resume.

## Main API Modules

```text
/auth
    POST /signup
    POST /login
    GET  /me
    PUT  /profile
    GET  /resume

/interviews
    Interview creation
    Question generation
    Answer submission
    Interview completion
    Analytics generation

/recordings
    POST /initiate/{interview_id}
    POST /{recording_id}/presigned-upload
    POST /{recording_id}/chunks/{chunk_number}
    PATCH /{recording_id}/complete
    GET /{recording_id}/status
    GET /{recording_id}/play

/proctoring
    Proctoring session management
    Violation tracking
    Risk calculation
```

## Frontend Routes

Main application routes include:

```text
/login
/signup

/interviews/new
/interviews/instructions
/interviews/:interviewId/live
/interviews/history
/interviews/:interviewId
/interviews/:interviewId/generate-analytics
/interviews/:interviewId/analytics

/settings

/proctoring-test
```

Protected routes require authentication.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, React Router, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL |
| Authentication | JWT |
| Cloud Storage | Amazon S3, Boto3 |
| AI | Google Gemini API |
| Video Processing | FFmpeg |
| Proctoring | MediaPipe, Browser APIs |
| HTTP Client | Axios |

## Key Backend Dependencies

The complete dependency list is available in `project_backend/requirements.txt`.

Major dependencies include:

- FastAPI
- SQLAlchemy
- Psycopg
- AsyncPG
- Pydantic
- Passlib
- Python-JOSE
- Boto3
- Google GenAI
- Uvicorn

## Development Notes

The application consists of two independently running applications:

- `project_backend` → FastAPI API
- `project_frontend` → React frontend

Start both applications during development.

**Backend:**
```bash
cd project_backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd project_frontend
npm run dev
```

The frontend communicates with the backend through the configured `VITE_API_BASE_URL`. All protected API requests use the authentication token stored by the frontend.