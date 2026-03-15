import { db } from "./db.js";
import { invoices } from "../shared/schema.js";

async function seed() {
  const allInvoices = await db.select().from(invoices);
  if (allInvoices.length === 0) {
    console.log("Seeding database...");
    await db.insert(invoices).values([
      {
        invoiceNumber: "IDE Nr. 000221",
        sellerName: "MB 'Dualis idea'",
        sellerCompanyCode: "304396347",
        buyerName: "UAB 'NORFOS MAŽMENA'",
        buyerCompanyCode: "110778328",
        items: [{ description: '2026 kulinarija - "Klasikiniai skoniai", 1 psl. dizaino projektas', priceWithoutVat: 350.00 }],
        vatRate: 21,
        totalWithoutVat: "350.00",
        vatAmount: "73.50",
        totalWithVat: "423.50",
        amountInWords: "Keturi šimtai dvidešimt trys Eur 50 ct",
      }
    ]);
    console.log("Database seeded.");
  } else {
    console.log("Database already seeded.");
  }
}

seed().catch(console.error);