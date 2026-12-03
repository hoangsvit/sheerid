import { closeSync, mkdirSync, openSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { dirname } from 'node:path';
import { AutomationError } from '../../core/errors.js';

interface HistoryRecord { id: string; [key: string]: unknown }
interface WaitingEntry { id: string; url: string }
function hasCode(cause: unknown, code: string) {
  return cause instanceof Error && 'code' in cause && cause.code === code;
}

export class JobRepository {
  private readonly filename: string;
  private readonly lockFile: string;
  private ownsLock = false;
  private db!: DatabaseSync;

  constructor(filename: string) {
    this.filename = filename;
    // Share the lock with older installations during migration.
    this.lockFile = `${filename}.lock`;
  }

  open() {
    mkdirSync(dirname(this.filename), { recursive: true });
    let lock;
    try {
      lock = openSync(this.lockFile, 'wx', 0o600);
    } catch (error) {
      if (!hasCode(error, 'EEXIST')) throw error;
      let owner;
      try { owner = JSON.parse(readFileSync(this.lockFile, 'utf8')); } catch { /* fail closed */ }
      if (!Number.isSafeInteger(owner?.pid) || owner.pid < 1) {
        throw new AutomationError('STORAGE_ERROR', 'Job history lock is invalid; check that the old service has stopped');
      }
      try {
        process.kill(owner.pid, 0);
        throw new AutomationError('STORAGE_ERROR', 'Another service owns this job history; stop it before restarting');
      } catch (cause) {
        if (!hasCode(cause, 'ESRCH')) throw cause;
      }
      unlinkSync(this.lockFile);
      lock = openSync(this.lockFile, 'wx', 0o600);
    }
    this.ownsLock = true;
    try {
      writeFileSync(lock, JSON.stringify({ pid: process.pid }));
    } finally {
      closeSync(lock);
    }
  }

  read() {
    const databaseFile = this.filename.replace(/\.json$/, '.sqlite');
    const fd = openSync(databaseFile, 'a', 0o600);
    closeSync(fd);
    this.db = new DatabaseSync(databaseFile);
    this.db.exec('PRAGMA secure_delete = ON');
    const version = this.db.prepare('PRAGMA user_version').get()?.user_version;
    if (version !== 0 && version !== 1) throw new AutomationError('STORAGE_ERROR', 'Unsupported job database version');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY NOT NULL, record TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS waiting (position INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, url TEXT NOT NULL);
    `);
    if (!version) return this.readLegacy();
    return this.db.prepare('SELECT id, record FROM jobs ORDER BY rowid').all().map(({ id, record }) => {
      if (typeof id !== 'string' || typeof record !== 'string') throw new AutomationError('STORAGE_ERROR', 'Invalid stored task');
      const job = JSON.parse(record);
      if (job.id !== id) throw new AutomationError('STORAGE_ERROR', 'Stored task ID does not match its record');
      return job;
    });
  }

  readLegacy() {
    let text;
    try { text = readFileSync(this.filename, 'utf8'); }
    catch (cause) {
      if (hasCode(cause, 'ENOENT')) return [];
      throw new AutomationError('STORAGE_ERROR', 'Cannot read saved job history', { cause });
    }
    try {
      const history = JSON.parse(text);
      if (history.version !== 1 || !Array.isArray(history.jobs)) throw new Error('Unsupported history format');
      return history.jobs;
    } catch (cause) {
      throw new AutomationError('STORAGE_ERROR', 'Saved job history is invalid; restore the history file before starting', { cause });
    }
  }

  write(jobs: HistoryRecord[], deleted: string[]) {
    this.transaction(() => {
      const save = this.db.prepare('INSERT INTO jobs(id,record) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET record=excluded.record');
      const remove = this.db.prepare('DELETE FROM jobs WHERE id=?');
      const admitted = this.db.prepare('DELETE FROM waiting WHERE id=?');
      for (const job of jobs) {
        save.run(job.id, JSON.stringify(job));
        admitted.run(job.id);
      }
      for (const id of deleted) remove.run(id);
      this.db.exec('PRAGMA user_version = 1');
    });
  }

  private transaction(operation: () => void) {
    try {
      this.db.exec('BEGIN IMMEDIATE');
      operation();
      this.db.exec('COMMIT');
    } catch (cause) {
      try { this.db.exec('ROLLBACK'); } catch { /* BEGIN may have failed. */ }
      throw new AutomationError('STORAGE_ERROR', 'Cannot save local queue', { cause });
    }
  }

  waiting() {
    return this.db.prepare('SELECT url FROM waiting ORDER BY position').all().map(row => row.url);
  }

  addWaiting(entries: WaitingEntry[]) {
    const insert = this.db.prepare('INSERT OR IGNORE INTO waiting(id,url) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE id=?)');
    this.transaction(() => {
      for (const { id, url } of entries) insert.run(id, url, id);
    });
    return this.waiting();
  }

  removeWaiting(id: string) {
    this.db.prepare('DELETE FROM waiting WHERE id=?').run(id);
    return this.waiting();
  }

  close() {
    if (!this.ownsLock) return;
    this.db?.close();
    this.ownsLock = false;
    try { unlinkSync(this.lockFile); }
    catch (cause) { if (!hasCode(cause, 'ENOENT')) throw cause; }
  }
}
