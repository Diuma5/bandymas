import React from "react";
import { Document, Page, Text, View, StyleSheet, Font, Image, renderToBuffer } from "@react-pdf/renderer";
import type { Invoice } from "../shared/schema.js";

// Logotipas pasiekiamas per public/ aplanką
const logoPath = "https://invoice-wizard-delta.vercel.app/logo.png";

Font.register({
  family: "Roboto",
  fonts: [
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf", fontWeight: 300 },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-lightitalic-webfont.ttf", fontWeight: 300, fontStyle: "italic" },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf", fontWeight: 400 },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-italic-webfont.ttf", fontWeight: 400, fontStyle: "italic" },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-medium-webfont.ttf", fontWeight: 500 },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-mediumitalic-webfont.ttf", fontWeight: 500, fontStyle: "italic" },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf", fontWeight: 700 },
    { src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bolditalic-webfont.ttf", fontWeight: 700, fontStyle: "italic" },
  ],
});

const S = StyleSheet.create({
  page: {
    fontFamily: "Roboto",
    fontSize: 9,
    color: "#1a1a1a",
    backgroundColor: "#fff",
    paddingHorizontal: 42,
    paddingTop: 0,
    paddingBottom: 42,
  },

  topBar: { height: 4, backgroundColor: "#fcaf17", marginHorizontal: -42, marginBottom: 24 },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 },
  titleBlock: { flex: 1 },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 3 },
  seriesLine: { fontSize: 11, fontWeight: 500, color: "#475569", marginBottom: 2 },
  dateLine:   { fontSize: 9,  color: "#64748b" },
  logo:       { width: 110, height: 46, objectFit: "contain" },

  addressSection: {
    flexDirection: "row",
    paddingBottom: 18,
    marginBottom: 18,
    borderBottomWidth: 0.75,
    borderBottomColor: "#f1f5f9",
  },
  addressBlock: { flex: 1 },
  addrLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    color: "#fcaf17",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  companyName: { fontSize: 10, fontWeight: 700, color: "#1e293b", marginBottom: 2 },
  detailLine:  { fontSize: 8.5, color: "#475569", marginBottom: 1.5 },

  bankSep: { height: 0.5, backgroundColor: "#f8fafc", marginTop: 4, marginBottom: 4 },

  table: { marginBottom: 0 },
  thead: {
    flexDirection: "row",
    backgroundColor: "#f8fafc",
    borderTopWidth: 0.75,
    borderTopColor: "#e2e8f0",
    borderBottomWidth: 0.75,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  th: { fontSize: 7, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.6 },
  trow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#f1f5f9",
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  td: { fontSize: 9, color: "#334155" },

  cNr:   { width: "6%",  textAlign: "center" },
  cDesc: { width: "48%" },
  cQty:  { width: "14%", textAlign: "center" },
  cUnit: { width: "16%", textAlign: "right" },
  cSum:  { width: "16%", textAlign: "right" },

  tableBorderBottom: { height: 0.75, backgroundColor: "#e2e8f0", marginBottom: 16 },

  bottomRow: { flexDirection: "row", marginBottom: 18 },
  paymentBlock: { flex: 1, paddingRight: 16 },
  paymentLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  paymentText: { fontSize: 9, color: "#334155", fontStyle: "italic" },

  totalsBlock: { width: 200 },
  totalRow:   { flexDirection: "row", justifyContent: "space-between", marginBottom: 4, paddingHorizontal: 4 },
  totalLabel: { fontSize: 9, color: "#475569" },
  totalVal:   { fontSize: 9, color: "#475569", fontWeight: 500 },

  grandBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fef9ec",
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginTop: 4,
    borderRadius: 3,
  },
  grandLabel: { fontSize: 10, fontWeight: 700, color: "#0f172a" },
  grandVal:   { fontSize: 10, fontWeight: 700, color: "#0f172a" },

  wordsLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 5,
  },
  wordsBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 0.75,
    borderColor: "#f1f5f9",
    borderRadius: 3,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 0,
  },
  wordsText: { fontSize: 9, color: "#1e293b", fontStyle: "italic", fontWeight: 500 },

  sigSection: {
    marginTop: "auto",
    paddingTop: 20,
    borderTopWidth: 0.75,
    borderTopColor: "#f1f5f9",
  },
  sigRow:      { flexDirection: "row", justifyContent: "space-between" },
  sigBlock:    { width: "47%", flexDirection: "column" },
  sigLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    color: "#fcaf17",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  sigName:    { fontSize: 9, fontWeight: 700, color: "#1e293b", marginBottom: 4 },
  sigBottom:  { marginTop: "auto" },
  sigLine:    { height: 0.5, backgroundColor: "#94a3b8", marginBottom: 4, opacity: 0.5 },
  sigCaption: { fontSize: 8, color: "#94a3b8", fontStyle: "italic" },
});

function InvoiceDocument({ data }: { data: Invoice }) {
  const date = (data as any).invoiceDate
    ? new Date((data as any).invoiceDate).toLocaleDateString("lt-LT")
    : data.createdAt
      ? new Date(data.createdAt).toLocaleDateString("lt-LT")
      : new Date().toLocaleDateString("lt-LT");

  return (
    <Document>
      <Page size="A4" style={S.page}>

        <View style={S.topBar} />

        <View style={S.header}>
          <View style={S.titleBlock}>
            <Text style={S.pageTitle}>SĄSKAITA FAKTŪRA</Text>
            <Text style={S.seriesLine}>Serija {data.invoiceNumber}</Text>
            <Text style={S.dateLine}>Data: {date}</Text>
          </View>
          <Image style={S.logo} src={logoPath} />
        </View>

        <View style={S.addressSection}>
          <View style={S.addressBlock}>
            <Text style={S.addrLabel}>Pardavėjas</Text>
            <Text style={S.companyName}>{data.sellerName}</Text>
            <Text style={S.detailLine}>Įmonės kodas: {data.sellerCompanyCode}</Text>
            <Text style={S.detailLine}>PVM mokėtojo kodas: {data.sellerVatCode}</Text>
            <Text style={S.detailLine}>Adresas: {data.sellerAddress}</Text>
            <View style={S.bankSep} />
            <Text style={S.detailLine}>Bankas: {data.sellerBank}</Text>
            <Text style={S.detailLine}>Banko kodas: {data.sellerBankCode}</Text>
            <Text style={[S.detailLine, { fontWeight: 500 }]}>a/s {data.sellerBankAccount}</Text>
          </View>
          <View style={S.addressBlock}>
            <Text style={S.addrLabel}>Pirkėjas</Text>
            <Text style={S.companyName}>{data.buyerName}</Text>
            <Text style={S.detailLine}>Įmonės kodas: {data.buyerCompanyCode}</Text>
            <Text style={S.detailLine}>PVM mokėtojo kodas: {data.buyerVatCode}</Text>
            <Text style={S.detailLine}>Adresas: {data.buyerAddress}</Text>
          </View>
        </View>

        <View style={S.table}>
          <View style={S.thead}>
            <Text style={[S.th, S.cNr]}>Nr.</Text>
            <Text style={[S.th, S.cDesc]}>Paslaugos pavadinimas</Text>
            <Text style={[S.th, S.cQty]}>Kiekis, vnt.</Text>
            <Text style={[S.th, S.cUnit]}>Vnt. kaina</Text>
            <Text style={[S.th, S.cSum]}>Kaina (be PVM)</Text>
          </View>
          {data.items.map((item: any, i: number) => (
            <View key={i} style={S.trow}>
              <Text style={[S.td, S.cNr, { color: "#64748b" }]}>{i + 1}</Text>
              <Text style={[S.td, S.cDesc, { fontWeight: 500, color: "#1e293b" }]}>{item.description}</Text>
              <Text style={[S.td, S.cQty, { color: "#475569" }]}>{item.quantity}</Text>
              <Text style={[S.td, S.cUnit, { color: "#475569" }]}>{Number(item.unitPrice).toFixed(2)} €</Text>
              <Text style={[S.td, S.cSum, { fontWeight: 700, color: "#1e293b" }]}>{Number(item.priceWithoutVat).toFixed(2)} €</Text>
            </View>
          ))}
        </View>
        <View style={S.tableBorderBottom} />

        <View style={S.bottomRow}>
          <View style={S.paymentBlock}>
            <Text style={S.paymentLabel}>Apmokėjimo sąlygos</Text>
            <Text style={S.paymentText}>{data.paymentTerms}</Text>
          </View>
          <View style={S.totalsBlock}>
            <View style={S.totalRow}>
              <Text style={S.totalLabel}>Suma be PVM:</Text>
              <Text style={S.totalVal}>{data.totalWithoutVat} €</Text>
            </View>
            <View style={S.totalRow}>
              <Text style={S.totalLabel}>PVM ({data.vatRate}%):</Text>
              <Text style={S.totalVal}>{data.vatAmount} €</Text>
            </View>
            <View style={S.grandBox}>
              <Text style={S.grandLabel}>Iš viso mokėti:</Text>
              <Text style={S.grandVal}>{data.totalWithVat} €</Text>
            </View>
          </View>
        </View>

        <Text style={S.wordsLabel}>Suma žodžiais</Text>
        <View style={S.wordsBox}>
          <Text style={S.wordsText}>{data.amountInWords}</Text>
        </View>

        <View style={S.sigSection}>
          <View style={[S.sigRow, { height: 60 }]}>
            <View style={S.sigBlock}>
              <Text style={S.sigLabel}>Sąskaitą išrašė</Text>
              <Text style={S.sigName}>Direktorius Vadim Liniov</Text>
              <View style={S.sigBottom}>
                <View style={S.sigLine} />
                <Text style={S.sigCaption}>(Pareigos, vardas, pavardė, parašas)</Text>
              </View>
            </View>
            <View style={S.sigBlock}>
              <Text style={S.sigLabel}>Sąskaitą priėmė</Text>
              <View style={S.sigBottom}>
                <View style={S.sigLine} />
                <Text style={S.sigCaption}>(Pareigos, vardas, pavardė, parašas)</Text>
              </View>
            </View>
          </View>
        </View>

      </Page>
    </Document>
  );
}

export async function generateInvoicePDF(invoice: Invoice): Promise<Buffer> {
  const buffer = await renderToBuffer(<InvoiceDocument data={invoice} />);
  return Buffer.from(buffer);
}
