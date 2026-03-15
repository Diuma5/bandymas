import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage.js";
import { api } from "../shared/routes.js";
import { generateInvoicePDF } from "./pdf.js";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.invoices.list.path, async (req, res) => {
    const invs = await storage.getInvoices();
    res.json(invs);
  });

  app.get(api.invoices.get.path, async (req, res) => {
    const inv = await storage.getInvoice(Number(req.params.id));
    if (!inv) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.json(inv);
  });

  app.post(api.invoices.create.path, async (req, res) => {
    try {
      const input = api.invoices.create.input.parse(req.body);
      const inv = await storage.createInvoice(input);
      res.status(201).json(inv);
    } catch (err) {
      console.error("Create invoice error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.invoices.update.path, async (req, res) => {
    try {
      const input = api.invoices.update.input.parse(req.body);
      const inv = await storage.updateInvoice(Number(req.params.id), input);
      res.json(inv);
    } catch (err) {
      console.error("Update invoice error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.invoices.delete.path, async (req, res) => {
    await storage.deleteInvoice(Number(req.params.id));
    res.status(204).send();
  });

  app.post("/api/pdf/preview", async (req, res) => {
    try {
      const invoiceData = { ...req.body, id: 0, createdAt: new Date() };
      const buffer = await generateInvoicePDF(invoiceData);
      const filename = `saskaita_${String(invoiceData.invoiceNumber || "preview").replace(/[^a-zA-Z0-9_\-]/g, "_")}.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (err) {
      console.error("PDF preview error:", err);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  app.get("/api/invoices/:id/pdf", async (req, res) => {
    try {
      const inv = await storage.getInvoice(Number(req.params.id));
      if (!inv) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      const buffer = await generateInvoicePDF(inv);
      const filename = `saskaita_${inv.invoiceNumber.replace(/[^a-zA-Z0-9_\-]/g, "_")}.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (err) {
      console.error("PDF generation error:", err);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  return httpServer;
}