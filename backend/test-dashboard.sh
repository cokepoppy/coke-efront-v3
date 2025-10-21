#!/bin/bash
# Login and get token
echo "Logging in..."
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pe-management.com","password":"admin123"}' \
  -s | jq -r '.accessToken')

echo "Token: ${TOKEN:0:20}..."

# Test stats endpoint
echo -e "\n=== Testing /api/dashboard/stats ==="
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/dashboard/stats -s | jq .

# Test charts endpoint  
echo -e "\n=== Testing /api/dashboard/charts ==="
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/dashboard/charts -s | jq .
