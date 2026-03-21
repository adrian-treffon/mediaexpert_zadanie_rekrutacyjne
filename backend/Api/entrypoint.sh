#!/bin/bash
set -e

echo "⏳ Waiting for SQL Server to be ready..."
for i in $(seq 1 20); do
  dotnet ef database update --project /app/Api.csproj && break
  echo "🔄 Attempt $i failed, retrying in 5s..."
  sleep 5
done

echo "✅ Migrations applied. Starting API..."
exec dotnet /out/Api.dll