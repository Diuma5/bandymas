import { db } from "./db.js";
import { invoices, type InsertInvoice, type Invoice } from "../shared/schema.js";
import { eq } from "drizzle-orm";

export interface IStorage {
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: number): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: number, updates: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(invoices.createdAt);
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db.insert(invoices).values({
      ...insertInvoice,
      items: insertInvoice.items as { description: string; quantity: number; unitPrice: number; priceWithoutVat: number }[],
      customFields: (insertInvoice.customFields || []) as { label: string; value: string }[],
    }).returning();
    return invoice;
  }

  async updateInvoice(id: number, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const [invoice] = await db.update(invoices)
      .set({
        ...updates,
        items: updates.items ? (updates.items as { description: string; quantity: number; unitPrice: number; priceWithoutVat: number }[]) : undefined,
        customFields: updates.customFields ? (updates.customFields as { label: string; value: string }[]) : undefined,
      })
      .where(eq(invoices.id, id))
      .returning();
    return invoice;
  }

  async deleteInvoice(id: number): Promise<void> {
    await db.delete(invoices).where(eq(invoices.id, id));
  }
}

export const storage = new DatabaseStorage();