
import boto3

s3 = boto3.client(
    "s3",
    endpoint_url="http://localhost:4566",
    aws_access_key_id="test",
    aws_secret_access_key="test",
    region_name="us-east-1"
)

# Write a test record
s3.put_object(
    Bucket="primary-storage",
    Key="test-record.json",
    Body='{"message": "Floci S3 connection successful"}',
    ContentType="application/json"
)

print("Record uploaded successfully!")

# Read the test record
response = s3.get_object(
    Bucket="primary-storage",
    Key="test-record.json"
)

print("Retrieved record:")
print(response["Body"].read().decode("utf-8"))
