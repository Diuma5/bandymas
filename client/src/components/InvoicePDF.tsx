import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer';
import type { Invoice } from "@shared/schema";
import logoUrl from "@assets/WideA_logotipas_1772204354616.png";

Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf', fontWeight: 300 },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf', fontWeight: 400 },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-medium-webfont.ttf', fontWeight: 500 },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf', fontWeight: 700 },
  ]
});

const styles = StyleSheet.create({
  page: { padding: '15mm', fontFamily: 'Roboto', fontSize: 9, color: '#1a1a1a', backgroundColor: '#fff' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 },
  titleBlock: { flex: 1 },
  title: { fontSize: 18, fontWeight: 700, color: '#000', marginBottom: 2 },
  invoiceMeta: { fontSize: 8.5, color: '#555', marginTop: 2 },
  logoImg: { width: 70, height: 28, objectFit: 'contain' },

  orangeLine: { height: 2.5, backgroundColor: '#fcaf17', marginBottom: 18 },

  addressSection: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  addressBlock: { width: '47%' },
  sectionLabel: { fontSize: 7, fontWeight: 700, color: '#fcaf17', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 },
  companyName: { fontWeight: 700, fontSize: 10, color: '#000', marginBottom: 3 },
  addressLine: { fontSize: 8.5, color: '#444', marginBottom: 1.5 },

  table: { marginBottom: 16 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f7f7f7',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tableHeaderText: { fontSize: 7.5, fontWeight: 700, color: '#888', textTransform: 'uppercase' },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#eeeeee',
  },
  colNr:   { width: '5%' },
  colDesc: { width: '50%' },
  colQty:  { width: '13%', textAlign: 'right' },
  colUnit: { width: '15%', textAlign: 'right' },
  colSum:  { width: '17%', textAlign: 'right' },

  totalsSection: { alignItems: 'flex-end', marginBottom: 20 },
  totalRow: { flexDirection: 'row', marginBottom: 3 },
  totalLabel: { width: 130, textAlign: 'right', paddingRight: 12, color: '#666', fontSize: 9 },
  totalVal:   { width: 80, textAlign: 'right', fontSize: 9 },
  grandTotalBox: {
    flexDirection: 'row',
    backgroundColor: '#fff8e7',
    borderWidth: 1,
    borderColor: '#fcaf17',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    borderRadius: 2,
  },
  grandLabel: { flex: 1, textAlign: 'right', paddingRight: 12, fontWeight: 700, fontSize: 11, color: '#000' },
  grandVal:   { width: 80, textAlign: 'right', fontWeight: 700, fontSize: 11, color: '#000' },

  divider: { height: 0.5, backgroundColor: '#e0e0e0', marginVertical: 14 },

  amountWords: { fontSize: 8.5, color: '#555', fontStyle: 'italic', marginTop: 4 },

  paymentBlock: { marginBottom: 16 },
  paymentText: { fontSize: 8.5, color: '#444' },

  signatureRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 28 },
  signatureBlock: { width: '45%' },
  signatureLabel: { fontSize: 7.5, color: '#999', marginBottom: 20 },
  signatureLine: { height: 0.5, backgroundColor: '#ccc', marginBottom: 4 },
  signatureCaption: { fontSize: 7.5, color: '#777' },
});

type PDFData = Pick<Invoice, 
  'invoiceNumber' | 'sellerName' | 'sellerCompanyCode' | 'sellerVatCode' | 
  'sellerAddress' | 'sellerBank' | 'sellerBankCode' | 'sellerBankAccount' |
  'buyerName' | 'buyerCompanyCode' | 'buyerVatCode' | 'buyerAddress' |
  'items' | 'vatRate' | 'totalWithoutVat' | 'vatAmount' | 'totalWithVat' |
  'amountInWords' | 'paymentTerms' | 'createdAt'
>;

export const InvoicePDF = ({ data }: { data: PDFData }) => {
  const date = data.createdAt ? new Date(data.createdAt).toLocaleDateString('lt-LT') : '';

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <View style={styles.header}>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>PVM SĄSKAITA FAKTŪRA</Text>
            <Text style={styles.invoiceMeta}>Serija {data.invoiceNumber}</Text>
            <Text style={styles.invoiceMeta}>Data: {date}</Text>
          </View>
          <Image style={styles.logoImg} src={logoUrl} />
        </View>

        <View style={styles.orangeLine} />

        <View style={styles.addressSection}>
          <View style={styles.addressBlock}>
            <Text style={styles.sectionLabel}>Pardavėjas</Text>
            <Text style={styles.companyName}>{data.sellerName}</Text>
            <Text style={styles.addressLine}>Įmonės kodas: {data.sellerCompanyCode}</Text>
            <Text style={styles.addressLine}>PVM kodas: {data.sellerVatCode}</Text>
            <Text style={styles.addressLine}>{data.sellerAddress}</Text>
            <Text style={styles.addressLine}>{data.sellerBank}, banko kodas {data.sellerBankCode}</Text>
            <Text style={styles.addressLine}>A/S: {data.sellerBankAccount}</Text>
          </View>
          <View style={styles.addressBlock}>
            <Text style={styles.sectionLabel}>Pirkėjas</Text>
            <Text style={styles.companyName}>{data.buyerName}</Text>
            <Text style={styles.addressLine}>Įmonės kodas: {data.buyerCompanyCode}</Text>
            <Text style={styles.addressLine}>PVM kodas: {data.buyerVatCode}</Text>
            <Text style={styles.addressLine}>{data.buyerAddress}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colNr]}>Nr.</Text>
            <Text style={[styles.tableHeaderText, styles.colDesc]}>Paslaugos pavadinimas</Text>
            <Text style={[styles.tableHeaderText, styles.colQty]}>Kiekis</Text>
            <Text style={[styles.tableHeaderText, styles.colUnit]}>Vnt. kaina</Text>
            <Text style={[styles.tableHeaderText, styles.colSum]}>Be PVM</Text>
          </View>
          {data.items.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.colNr}>{i + 1}</Text>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colUnit}>{Number(item.unitPrice).toFixed(2)} €</Text>
              <Text style={styles.colSum}>{Number(item.priceWithoutVat).toFixed(2)} €</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Suma be PVM:</Text>
            <Text style={styles.totalVal}>{data.totalWithoutVat} €</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>PVM ({data.vatRate}%):</Text>
            <Text style={styles.totalVal}>{data.vatAmount} €</Text>
          </View>
          <View style={styles.grandTotalBox}>
            <Text style={styles.grandLabel}>Iš viso mokėti:</Text>
            <Text style={styles.grandVal}>{data.totalWithVat} €</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.paymentBlock}>
          <Text style={styles.sectionLabel}>Suma žodžiais</Text>
          <Text style={styles.amountWords}>{data.amountInWords}</Text>
        </View>

        <View style={styles.paymentBlock}>
          <Text style={styles.sectionLabel}>Apmokėjimo sąlygos</Text>
          <Text style={styles.paymentText}>{data.paymentTerms}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.signatureRow}>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLabel}>Pardavėjo atstovas</Text>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureCaption}>Direktorius Vadim Liniov</Text>
            <Text style={[styles.signatureCaption, { color: '#aaa', marginTop: 2 }]}>(Pareigos, vardas, pavardė, parašas)</Text>
          </View>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLabel}>Pirkėjo atstovas</Text>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureCaption}>(Pareigos, vardas, pavardė, parašas)</Text>
          </View>
        </View>

      </Page>
    </Document>
  );
};
