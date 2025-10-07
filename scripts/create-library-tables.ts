import { db, librarySchema } from '../db';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

async function createTables() {
  try {
    // Create tables manually since migration tools are having issues
    await db.run(`
      CREATE TABLE IF NOT EXISTS book (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        isbn TEXT UNIQUE,
        category TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'available',
        total_copies INTEGER NOT NULL DEFAULT 1,
        available_copies INTEGER NOT NULL DEFAULT 1,
        published_year INTEGER,
        publisher TEXT,
        description TEXT,
        cover_image TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    await db.run(`
      CREATE TABLE IF NOT EXISTS member (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        student_id TEXT NOT NULL UNIQUE,
        grade TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        phone TEXT,
        address TEXT,
        membership_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    await db.run(`
      CREATE TABLE IF NOT EXISTS loan (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        member_id TEXT NOT NULL,
        borrow_date TEXT NOT NULL,
        due_date TEXT NOT NULL,
        return_date TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        late_fee INTEGER DEFAULT 0,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (book_id) REFERENCES book(id) ON DELETE CASCADE,
        FOREIGN KEY (member_id) REFERENCES member(id) ON DELETE CASCADE
      )
    `);

    await db.run(`
      CREATE TABLE IF NOT EXISTS loan_history (
        id TEXT PRIMARY KEY,
        loan_id TEXT NOT NULL,
        action TEXT NOT NULL,
        action_date TEXT NOT NULL,
        notes TEXT,
        performed_by TEXT,
        FOREIGN KEY (loan_id) REFERENCES loan(id) ON DELETE CASCADE,
        FOREIGN KEY (performed_by) REFERENCES member(id) ON DELETE SET NULL
      )
    `);

    console.log('✅ Library tables created successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
  } finally {
    process.exit(0);
  }
}

createTables();