
import boto3

s3 = boto3.client(
    "s3",
    endpoint_url="http://localhost:4566",
    aws_access_key_id="test",
    aws_secret_access_key="test",
    region_name="us-east-1"
)

buckets = ["primary-storage", "backup-storage"]

for bucket in buckets:
    try:
        s3.create_bucket(Bucket=bucket)
        print(f"Created bucket: {bucket}")
    except Exception as e:
        print(f"Bucket {bucket}: {e}")

print("\nAvailable S3 buckets:")
for bucket in s3.list_buckets()["Buckets"]:
    print("-", bucket["Name"])
