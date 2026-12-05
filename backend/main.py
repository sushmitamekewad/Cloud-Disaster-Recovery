
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import boto3
import json
import time
import os
from botocore.exceptions import ClientError

app = FastAPI(
    title="Cloud Disaster Recovery System",
    description="S3-based cloud backup and restore system using Floci",
    version="2.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Floci S3 connection
s3 = boto3.client(
    "s3",
    endpoint_url=os.getenv(
        "AWS_ENDPOINT_URL", "http://localhost:4566"
    ),
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID", "test"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY", "test"),
    region_name=os.getenv("AWS_DEFAULT_REGION", "us-east-1")
)

PRIMARY_BUCKET = "primary-storage"
BACKUP_BUCKET = "backup-storage"
STORAGE_KEY = "records.json"

primary_available = True
last_recovery_time = None
last_data_loss = 0


class Record(BaseModel):
    name: str
    data: str


# Read records from an S3 bucket
def read_storage(bucket):
    try:
        response = s3.get_object(
            Bucket=bucket,
            Key=STORAGE_KEY
        )
        content = response["Body"].read().decode("utf-8")
        return json.loads(content)

    except ClientError as error:
        code = error.response["Error"]["Code"]

        if code in ["NoSuchKey", "404", "NotFound"]:
            return []

        raise


# Write records to an S3 bucket
def write_storage(bucket, records):
    s3.put_object(
        Bucket=bucket,
        Key=STORAGE_KEY,
        Body=json.dumps(records, indent=4),
        ContentType="application/json"
    )


@app.get("/")
def home():
    return {
        "message": "Cloud Disaster Recovery System",
        "status": "running",
        "storage": "Floci S3"
    }


@app.post("/records")
def create_record(record: Record):
    if not primary_available:
        raise HTTPException(
            503, "Primary storage is unavailable"
        )

    records = read_storage(PRIMARY_BUCKET)

    new_id = max(
        [item["id"] for item in records],
        default=0
    ) + 1

    new_record = {
        "id": new_id,
        "name": record.name,
        "data": record.data
    }

    records.append(new_record)
    write_storage(PRIMARY_BUCKET, records)

    return {
        "message": "Record created successfully in S3",
        "record": new_record
    }


@app.get("/records")
def get_records():
    if not primary_available:
        raise HTTPException(
            503, "Primary storage has failed"
        )

    return {
        "records": read_storage(PRIMARY_BUCKET)
    }


@app.post("/backup")
def create_backup():
    if not primary_available:
        raise HTTPException(
            503, "Cannot backup failed primary storage"
        )

    records = read_storage(PRIMARY_BUCKET)
    write_storage(BACKUP_BUCKET, records)

    return {
        "message": "S3 backup completed successfully",
        "records_backed_up": len(records)
    }


@app.post("/simulate-failure")
def simulate_failure():
    global primary_available

    primary_available = False

    return {
        "message": "Primary storage failure simulated",
        "primary_status": "FAILED",
        "backup_status": "AVAILABLE"
    }


@app.post("/restore")
def restore_backup():
    global primary_available
    global last_recovery_time
    global last_data_loss

    start_time = time.perf_counter()

    backup_records = read_storage(BACKUP_BUCKET)
    primary_records = read_storage(PRIMARY_BUCKET)

    if not backup_records and not primary_records:
        raise HTTPException(
            400, "No backup available to restore"
        )

    backup_ids = {
        record["id"] for record in backup_records
    }

    primary_ids = {
        record["id"] for record in primary_records
    }

    last_data_loss = len(primary_ids - backup_ids)

    write_storage(PRIMARY_BUCKET, backup_records)
    primary_available = True

    last_recovery_time = round(
        time.perf_counter() - start_time, 4
    )

    return {
        "message": "System restored successfully from S3 backup",
        "restored_records": len(backup_records),
        "data_loss": last_data_loss,
        "recovery_time_seconds": last_recovery_time
    }


@app.get("/status")
def get_status():
    return {
        "primary_storage": (
            "AVAILABLE" if primary_available else "FAILED"
        ),
        "backup_storage": "AVAILABLE",
        "recovery_time_seconds": last_recovery_time,
        "missing_records": last_data_loss
    }
