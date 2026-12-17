import "server-only";
import { getDatabasePool, hasDatabaseConfig } from "@/server/shared/database.server";
import type { ContactInput } from "./validation";

export type ContactStatus = "Unread" | "Read" | "Archived";

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
}

interface ContactRow {
  id: string | number;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

const inMemoryMessages: ContactMessageRecord[] = [];

function mapRowToRecord(row: ContactRow): ContactMessageRecord {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    message: row.message,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export interface ContactMessageCounts {
  all: number;
  Unread: number;
  Read: number;
  Archived: number;
}

export interface ListContactMessagesResult {
  items: ContactMessageRecord[];
  counts: ContactMessageCounts;
}

export async function createContactMessage(input: ContactInput): Promise<ContactMessageRecord> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<ContactRow>(
      `INSERT INTO contact_messages (name, email, message, status, created_at, updated_at)
       VALUES ($1, $2, $3, 'Unread', NOW(), NOW())
       RETURNING id, name, email, message, status, created_at, updated_at`,
      [input.name, input.email, input.message],
    );

    return mapRowToRecord(result.rows[0]);
  }

  const now = new Date().toISOString();
  const record: ContactMessageRecord = {
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email,
    message: input.message,
    status: "Unread",
    createdAt: now,
    updatedAt: now,
  };

  inMemoryMessages.push(record);
  return record;
}

export async function listContactMessages(options?: {
  status?: ContactStatus;
  limit?: number;
  offset?: number;
}): Promise<ListContactMessagesResult> {
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const offset = Math.max(options?.offset ?? 0, 0);

  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();

    const countResult = await pool.query<{ status: ContactStatus; count: string }>(
      `SELECT status, COUNT(*)::text AS count FROM contact_messages GROUP BY status`,
    );

    const counts: ContactMessageCounts = { all: 0, Unread: 0, Read: 0, Archived: 0 };
    for (const row of countResult.rows) {
      const num = Number(row.count) || 0;
      if (row.status === "Unread" || row.status === "Read" || row.status === "Archived") {
        counts[row.status] = num;
      }
      counts.all += num;
    }

    const params: unknown[] = [];
    let whereClause = "";
    if (options?.status) {
      params.push(options.status);
      whereClause = `WHERE status = $${params.length}`;
    }

    params.push(limit, offset);
    const rowsResult = await pool.query<ContactRow>(
      `SELECT id, name, email, message, status, created_at, updated_at
       FROM contact_messages
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    return {
      items: rowsResult.rows.map(mapRowToRecord),
      counts,
    };
  }

  const counts: ContactMessageCounts = {
    all: inMemoryMessages.length,
    Unread: inMemoryMessages.filter((m) => m.status === "Unread").length,
    Read: inMemoryMessages.filter((m) => m.status === "Read").length,
    Archived: inMemoryMessages.filter((m) => m.status === "Archived").length,
  };

  const sorted = [...inMemoryMessages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const filtered = options?.status ? sorted.filter((m) => m.status === options.status) : sorted;

  return {
    items: filtered.slice(offset, offset + limit),
    counts,
  };
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactStatus,
): Promise<ContactMessageRecord | null> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<ContactRow>(
      `UPDATE contact_messages
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, message, status, created_at, updated_at`,
      [status, id],
    );

    return result.rows[0] ? mapRowToRecord(result.rows[0]) : null;
  }

  const index = inMemoryMessages.findIndex((m) => m.id === id);
  if (index === -1) {
    return null;
  }

  const updated: ContactMessageRecord = {
    ...inMemoryMessages[index],
    status,
    updatedAt: new Date().toISOString(),
  };
  inMemoryMessages[index] = updated;
  return updated;
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query(`DELETE FROM contact_messages WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  const index = inMemoryMessages.findIndex((m) => m.id === id);
  if (index === -1) {
    return false;
  }

  inMemoryMessages.splice(index, 1);
  return true;
}
