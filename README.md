
# Cloud Disaster Recovery System

A cloud-based disaster recovery prototype that demonstrates data backup, primary storage failure simulation, and recovery using Amazon S3-compatible storage through Floci.

## 1. Project Overview

This project demonstrates how a cloud application can protect data against storage failures through backup and restoration.

Users can:
- Create and store records.
- Back up primary storage to a separate S3 bucket.
- Simulate primary storage failure.
- Restore records from backup storage.
- Monitor storage availability and recovery performance.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| Cloud Storage | Floci AWS Emulator, S3 |
| AWS SDK | Boto3 |
| API Communication | REST API |
| Version Control | Git and GitHub |

## 3. Architecture

```text
        User
         |
         v
  React Dashboard
    (Port 5173)
         |
         v
   FastAPI Backend
    (Port 8000)
         |
         v
    Boto3 / AWS SDK
         |
         v
     Floci S3
       /   \
      v     v
  Primary  Backup
  Bucket   Bucket
```

## 4. Project Structure

```text
Cloud-Disaster-Recovery/
│
├── backend/
│   ├── main.py
│   ├── s3_setup.py
│   ├── s3_test.py
│   ├── primary.json
│   └── backup.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.ts
│
├── screenshots/
│   ├── normal-operation.pdf
│   ├── failure-simulation.pdf
│   └── recovery.pdf
│
└── README.md
```

## 5. Setup and Execution

### Prerequisites
- Python
- Node.js and npm
- Docker Desktop
- Floci CLI

### Step 1: Start Floci

Start Docker Desktop, then run:

```powershell
floci start
```

### Step 2: Start Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install fastapi uvicorn boto3 python-dotenv
python s3_setup.py
uvicorn main:app --reload
```

Backend API:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### Step 3: Start Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm install lucide-react
npm run dev
```

Frontend:

http://localhost:5173

## 6. Disaster Recovery Workflow

1. Create records in primary storage.
2. Click **Create Backup** to copy records into backup storage.
3. Click **Simulate Failure** to make primary storage unavailable.
4. Click **Restore System** to recover data from the backup bucket.
5. Monitor recovery time and missing records.

## 7. Testing

The prototype was tested using the following scenarios:

| Test | Expected Result |
|---|---|
| Create record | Record stored successfully |
| Create backup | Backup created in S3 |
| Simulate failure | Primary storage becomes FAILED |
| Restore system | Primary storage becomes AVAILABLE |
| Check status | Storage and recovery metrics displayed |

### Demonstrated Recovery Results

- Records restored: 2
- Data loss: 1 record
- Recovery time: 0.0102 seconds
- Primary storage: AVAILABLE
- Backup storage: AVAILABLE

*These are results from the demonstrated test run.*

## 8. Screenshots

Screenshots and evidence of the working dashboard are available in the `screenshots` folder.

## 9. Conclusion

The Cloud Disaster Recovery System demonstrates a basic cloud backup and recovery workflow using an S3-compatible storage emulator. It provides an interactive dashboard to monitor storage, simulate failures, and restore data from backups.

## 10. Repository

GitHub: https://github.com/sushmitamekewad/Cloud-Disaster-Recovery
