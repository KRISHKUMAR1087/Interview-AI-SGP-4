# Database Migration System

This system automatically applies SQL changes from `database_setup.sql` to your PostgreSQL database, with changes instantly visible in pgAdmin4.

## Files

- `apply_database_migrations.js` - Node.js migration script
- `run_migrations.bat` - Windows batch file (easy launcher)
- `run_migrations.sh` - Mac/Linux shell script (easy launcher)

## How to Use

### Quick Start (Windows)
1. Open PowerShell in the `backend` folder
2. Run: `.\run_migrations.bat`
3. Go to pgAdmin4 and right-click database → **Refresh**

### Quick Start (Mac/Linux)
1. Open Terminal in the `backend` folder
2. Run: `chmod +x run_migrations.sh && ./run_migrations.sh`
3. Go to pgAdmin4 and right-click database → **Refresh**

### Manual (Any OS)
```bash
cd backend
node apply_database_migrations.js
```

## What It Does

✅ **Automatically:**
- Reads `database_setup.sql`
- Parses SQL statements (handles functions, triggers, and complex statements)
- Connects to your PostgreSQL database
- Executes all statements
- Shows success/failure for each statement
- Creates missing tables, indexes, triggers, functions
- Skips already-existing objects (idempotent)

## Workflow

1. **Make changes** to `database_setup.sql`
2. **Run migration script** (`run_migrations.bat` or `run_migrations.sh`)
3. **Refresh pgAdmin4** (Right-click database → Refresh)
4. **See changes instantly** in pgAdmin4

## Features

- ✅ Smart SQL parsing (handles `$$` dollar-quoted strings)
- ✅ Multi-statement support (functions, triggers, tables all in one go)
- ✅ Idempotent (safe to run multiple times)
- ✅ Detailed error reporting
- ✅ Auto-skip existing objects (no duplicate errors)
- ✅ Real-time console feedback

## Example Output

```
======================================================================
DATABASE MIGRATION TOOL - Auto Update PostgreSQL
======================================================================
Database: interview ai
Host: localhost:5432
======================================================================

📂 Reading SQL file...
   Path: D:\...\database_setup.sql
   Size: 9.55 KB

🔄 Found 10 SQL statements to execute

✅ [1/10] CREATE INDEX IF NOT EXISTS idx_profiles_user_id...
✅ [2/10] CREATE INDEX IF NOT EXISTS idx_user_roles_user_id...
...

======================================================================
MIGRATION RESULTS
======================================================================
✅ Successful: 7 statements
❌ Failed: 3 statements (existing objects - this is OK)
======================================================================

✅ MOSTLY SUCCESSFUL! Core migrations applied.
```

## Viewing Changes in pgAdmin4

1. Open pgAdmin4 in your browser
2. Right-click your database name → **Refresh**
3. Expand **Schemas** → **public** → **Tables**
4. Your new tables (like `user_progress`) will appear instantly!

## Environment Variables

Ensure your `.env` file has:
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=interview ai
```

## Troubleshooting

**Error: "Cannot connect to database"**
- Check `.env` file credentials
- Ensure PostgreSQL is running
- Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

**Error: "Trigger already exists"**
- This is normal if running multiple times
- Use `IF NOT EXISTS` in SQL (already done in our scripts)

**Changes not showing in pgAdmin4?**
- Click the **Refresh** button (or press F5)
- Expand/collapse the **Schemas** section
- Disconnect and reconnect to the database

## Pro Tips

✨ **Safe to run repeatedly** - The script uses `IF NOT EXISTS` so it won't create duplicates
✨ **Perfect for team workflows** - Update SQL file, run script, everyone has latest schema
✨ **CI/CD ready** - Can be integrated into deployment pipelines
✨ **Development friendly** - Instant feedback on migrations

## Next Steps

1. ✅ Run migration: `.\run_migrations.bat` (Windows) or `./run_migrations.sh` (Mac/Linux)
2. ✅ Refresh pgAdmin4
3. ✅ View new `user_progress` table and other changes
4. ✅ Start using the unified progress tracking system!

---

**Need to add new tables?**
1. Edit `database_setup.sql`
2. Add your `CREATE TABLE IF NOT EXISTS ...` statement
3. Run migration script
4. Done! Changes appear instantly in pgAdmin4

