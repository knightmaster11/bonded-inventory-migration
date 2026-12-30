import { beforeEach, afterEach, expect, test } from 'vitest';
import knex from 'knex';
import { ensureSchema } from '../src/schema.js';
import { nextDocNo } from '../src/services/documents.js';

let db;

beforeEach(async () => {
  db = knex({
    client: 'better-sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
  });
  await ensureSchema(db);
});

afterEach(() => db.destroy());
test('first document of the month gets number 0001', async () => {
  const docNo = await nextDocNo(db, 'BC30', '2026-09-20');
  expect(docNo).toBe('BC30/2026/09/0001');
});

test('second document of the month gets number 0002', async () => {
  await db('documents').insert({
    doc_no: 'BC30/2026/09/0001',
    direction: 'OUT',
    bc_type: 'BC30',
    doc_date: '2026-09-20',
  });

  const docNo = await nextDocNo(db, 'BC30', '2026-09-22');
  expect(docNo).toBe('BC30/2026/09/0002');
});
