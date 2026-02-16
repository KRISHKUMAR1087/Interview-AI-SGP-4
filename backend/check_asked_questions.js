const db = require('./src/config/db');

const fs = require('fs');
const path = require('path');

async function checkTable() {
  try {
    const res = await db.query("SELECT to_regclass('public.asked_questions')");
    let msg = "";
    if (res.rows[0].to_regclass) {
      msg = "Table 'asked_questions' EXISTS.";
    } else {
      msg = "Table 'asked_questions' DOES NOT EXIST.";
    }
    fs.writeFileSync(path.join(__dirname, 'check_result.txt'), msg);
    process.exit(0);
  } catch (err) {
    fs.writeFileSync(path.join(__dirname, 'check_result.txt'), "Error: " + err.message);
    process.exit(1);
  }
}

checkTable();
