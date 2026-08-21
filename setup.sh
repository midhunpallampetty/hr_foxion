#!/bin/bash
set -e
echo "Starting Attendance & Salary System Setup..."
npm install --no-audit --no-fund
echo "Pushing database schema..."
npx prisma db push --schema=prisma/schema.prisma
echo "Seeding database..."
npx tsx prisma/seed.ts
echo "Setup completed successfully!"
