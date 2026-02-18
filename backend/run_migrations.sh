#!/bin/bash
# Database Migration Runner for Mac/Linux
# This script applies latest database changes to PostgreSQL

cd "$(dirname "$0")"

echo ""
echo "============================================================"
echo "  DATABASE MIGRATION RUNNER"
echo "============================================================"
echo "  This tool applies SQL changes from database_setup.sql"
echo "  Changes will automatically appear in pgAdmin4"
echo "============================================================"
echo ""

node apply_database_migrations.js

echo ""
echo "============================================================"
echo "  NEXT STEPS:"
echo "  1. Check pgAdmin4 in your browser"
echo "  2. Right-click the database and select 'Refresh'"
echo "  3. Expand 'Schemas' > 'public' to see new tables/changes"
echo "============================================================"
echo ""
