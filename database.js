const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./shortener.db', (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});
const createTables = () => {
    db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS short_urls (
        shortcode TEXT PRIMARY KEY,
        original_url TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS clicks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shortcode TEXT NOT NULL,
        clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        referrer TEXT,
        location TEXT,
        FOREIGN KEY (shortcode) REFERENCES short_urls (shortcode)
      )
    `);
    console.log('Tables are ready or already exist.');
  });
};
module.exports = { db, createTables };