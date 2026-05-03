# Project Instructions — VoiceScript

This document provides detailed instructions on how to set up, run, and interact with the VoiceScript Court Reporting Workflow Manager.

---

## 1. Getting Started with Docker

To run the full stack (API, Web, and Database) using Docker:

1.  **Build and Start Containers**:
    Run the following command in the `app` directory:
    ```bash
    docker compose up --build
    ```
2.  **Initialize Database (Seeding)**:
    Once the containers are up and healthy, run the seed command to populate the database with default users, reporters, and editors:
    ```bash
    # Run this from your host machine in the app directory
    npm run seed
    ```
    *Note: This will create the initial Admin, Reporter, and Editor accounts.*

---

## 2. Default User Credentials (Seeder)

Use these accounts to explore the different roles in the system. All accounts share the same default password.

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@voicescript.com` | `password123` |
| **Reporter** | `budi@voicescript.com` | `password123` |
| **Editor** | `dewi@voicescript.com` | `password123` |

---

## 3. Workflow Guide

Follow these steps to experience the complete court reporting workflow:

### Step 1: Create a Job & Assign Reporter
- **Actor**: Login as **Admin**.
- **Action**: Go to the Dashboard, click "Create New Job". 
- **Action**: After creation, click "Auto Assign" or manually select a reporter (e.g., Budi Santoso) from the dropdown.

### Step 2: Upload Audio
- **Actor**: Login as **Admin** or the assigned **Reporter**.
- **Action**: On the Job Detail page, click "Upload Audio" and select an MP3/WAV file.
- **Result**: The job status remains `ASSIGNED`, but the "Start AI Transcription" button becomes active.

### Step 3: AI Transcription & Summarization
- **Actor**: Admin or Reporter.
- **Action**: Click "Start AI Transcription". The system will use Groq (or Mock mode) to generate a verbatim transcript.
- **Action**: Once transcribed, click "AI Summary" to generate a concise legal summary.

### Step 4: Review & Editor Assignment
- **Actor**: Admin.
- **Action**: Select an **Editor** (e.g., Dewi Lestari) to proofread the transcript.
- **Action**: Click "Mark as Reviewed" once the quality check is done.

### Step 5: Completion & Payout
- **Actor**: Admin.
- **Action**: Click "Complete Job".
- **Result**: The system calculates the final payouts for the Reporter (per minute) and Editor (flat fee). View the breakdown in the "Payment Summary" tab.
