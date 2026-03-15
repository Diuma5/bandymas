import { pgTable, text, serial, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  invoiceNumber: text("invoice_number").notNull(),
  sellerName: text("seller_name").notNull(),
  sellerCompanyCode: text("seller_company_code").notNull(),
  sellerVatCode: text("seller_vat_code").notNull(),
  sellerAddress: text("seller_address").notNull(),
  sellerBank: text("seller_bank").notNull(),
  sellerBankCode: text("seller_bank_code").notNull(),
  sellerBankAccount: text("seller_bank_account").notNull(),
  buyerName: text("buyer_name").notNull(),
  buyerCompanyCode: text("buyer_company_code").notNull(),
  buyerVatCode: text("buyer_vat_code").notNull(),
  buyerAddress: text("buyer_address").notNull(),
  paymentTerms: text("payment_terms").notNull().default("Sąskaitos apmokėjimas per 30 kalendorinių dienų"),
  customFields: jsonb("custom_fields").$type<{ label: string; value: string }[]>().notNull().default([]),
  items: jsonb("items").notNull().$type<{ description: string; quantity: number; unitPrice: number; priceWithoutVat: number }[]>(),
  vatRate: integer("vat_rate").notNull().default(21),
  totalWithoutVat: text("total_without_vat").notNull(),
  vatAmount: text("vat_amount").notNull(),
  totalWithVat: text("total_with_vat").notNull(),
  amountInWords: text("amount_in_words").notNull(),
  invoiceDate: text("invoice_date").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;