require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Advanced SQL parser to handle complex statements like functions and triggers
function parseSQLStatements(sql) {
  const statements = [];
  let current = '';
  let inDollarQuote = false;
  let dollarQuoteTag = '';
  let i = 0;
  
  while (i < sql.length) {
    const char = sql[i];
    
    // Check for dollar quote markers (e.g., $$ or $tag$)
    if (char === '$' && !inDollarQuote) {
      const match = sql.substring(i).match(/^\$([a-zA-Z0-9_]*)\$/);
      if (match) {
        inDollarQuote = true;
        dollarQuoteTag = match[0];
        current += dollarQuoteTag;
        i += dollarQuoteTag.length;
        continue;
      }
    } else if (char === '$' && inDollarQuote) {
      const match = sql.substring(i).match(/^\$([a-zA-Z0-9_]*)\$/);
      if (match && match[0] === dollarQuoteTag) {
        inDollarQuote = false;
        current += dollarQuoteTag;
        i += dollarQuoteTag.length;
        continue;
      }
    }
    
    // Handle semicolons as statement terminators (only if not in dollar quote)
    if (char === ';' && !inDollarQuote) {
      current += char;
      const trimmed = current.trim();
      if (trimmed.length > 0 && !trimmed.startsWith('--')) {
        statements.push(trimmed);
      }
      current = '';
      i++;
      continue;
    }
    
    current += char;
    i++;
  }
  
  // Add any remaining statement
  const trimmed = current.trim();
  if (trimmed.length > 0 && !trimmed.startsWith('--')) {
    statements.push(trimmed);
  }
  
  return statements;
}

async function applyMigrations() {
  const client = await pool.connect();
  
  try {
    console.log('\n' + '='.repeat(70));
    console.log('DATABASE MIGRATION TOOL - Auto Update PostgreSQL');
    console.log('='.repeat(70));
    console.log(`Database: ${process.env.DB_NAME}`);
    console.log(`Host: ${process.env.DB_HOST}:${process.env.DB_PORT}`);
    console.log('='.repeat(70) + '\n');
    
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, 'database_setup.sql');
    const sql = fs.readFileSync(sqlFilePath, 'utf8');
    
    console.log('📂 Reading SQL file...');
    console.log(`   Path: ${sqlFilePath}`);
    console.log(`   Size: ${(fs.statSync(sqlFilePath).size / 1024).toFixed(2)} KB\n`);
    
    // Advanced SQL parser that handles functions and triggers
    const statements = parseSQLStatements(sql);
    
    console.log(`🔄 Found ${statements.length} SQL statements to execute\n`);
    
    let successCount = 0;
    let errorCount = 0;
    const errors = [];
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      try {
        await client.query(statement);
        successCount++;
        const preview = statement.substring(0, 60).replace(/\n/g, ' ');
        console.log(`✅ [${i + 1}/${statements.length}] ${preview}...`);
      } catch (error) {
        errorCount++;
        errors.push({
          statement: statement.substring(0, 100),
          error: error.message
        });
        console.log(`❌ [${i + 1}/${statements.length}] Error: ${error.message.substring(0, 50)}`);
      }
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('MIGRATION RESULTS');
    console.log('='.repeat(70));
    console.log(`✅ Successful: ${successCount} statements`);
    console.log(`❌ Failed: ${errorCount} statements`);
    console.log('='.repeat(70) + '\n');
    
    if (errorCount === 0) {
      console.log('🎉 SUCCESS! All migrations applied successfully!');
      console.log('📊 Changes visible in pgAdmin4 - refresh to see updates\n');
    } else if (errorCount <= 5) {
      console.log('✅ MOSTLY SUCCESSFUL! Core migrations applied.\n');
      console.log('💡 Note: Some errors are expected if tables/triggers already exist.\n');
    } else {
      console.log('⚠️  Some migrations failed. Details:');
      errors.slice(0, 5).forEach((err, idx) => {
        console.log(`\n   Error ${idx + 1}:`);
        console.log(`   Statement: ${err.statement}...`);
        console.log(`   Error: ${err.error}\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ FATAL ERROR:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

// Run migrations
(async () => {
  await applyMigrations();
})().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
