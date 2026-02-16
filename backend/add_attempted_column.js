const db = require('./src/config/db');

const addColumn = async () => {
    try {
        console.log('Adding attempted column to aptitude_results table...');
        await db.query(`
            ALTER TABLE aptitude_results 
            ADD COLUMN IF NOT EXISTS attempted INTEGER DEFAULT 0;
        `);
        console.log('Column added successfully.');
    } catch (error) {
        console.error('Error adding column:', error);
    } finally {
        process.exit();
    }
};

addColumn();
