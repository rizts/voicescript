#!/bin/sh

# Wait for DB to be really ready
echo "Waiting for database..."
# Run Prisma push to sync schema with Postgres
npx prisma db push --accept-data-loss
# Run seed
npx prisma db seed

echo "Database ready, starting app..."
node dist/index.js
