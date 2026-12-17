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

export async function createContactMessage(input: ContactInput): Promise<ContactMessageRecord> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<ContactRow>(
      `INSERT INTO contact_messages (name, email, message, status, created_at, updated_at)
       VALUES ($1, $2, $3, 'Unread', NOW(), NOW())
       RETURNING id, name, email, message, status, created_at, updated_at`,
      [input.name, input.email, input.message],
    );

    const row = result.rows[0];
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
