import React from 'react';
import { format } from "date-fns";
import logoImg from "@assets/WideA_logotipas_1772204354616.png";

export interface InvoicePreviewData {
  invoiceNumber: string;
  sellerName: string;
  sellerCompanyCode: string;
  sellerVatCode: string;
  sellerAddress: string;
  sellerBank: string;
  sellerBankCode: string;
  sellerBankAccount: string;
  buyerName: string;
  buyerCompanyCode: string;
  buyerVatCode: string;
  buyerAddress: string;
  paymentTerms: string;
  customFields?: { label: string; value: string }[];
  items: { description: string; quantity: number; unitPrice: number; priceWithoutVat: number }[];
  vatRate: number;
  totalWithoutVat: string;
  vatAmount: string;
  totalWithVat: string;
  amountInWords: string;
  invoiceDate?: string;
  createdAt?: Date;
}

interface InvoicePreviewProps {
  data: InvoicePreviewData;
}

export const InvoicePreview = React.forwardRef<HTMLDivElement, InvoicePreviewProps>(
  ({ data }, ref) => {
    const today = data.invoiceDate
      ? new Date(data.invoiceDate)
      : data.createdAt
        ? new Date(data.createdAt)
        : new Date();

    return (
      <div 
        ref={ref} 
        className="invoice-paper bg-white text-slate-900 font-sans relative overflow-hidden flex flex-col"
        style={{ padding: '15mm' }}
      >
        {/* Decorative element */}
        <div className="absolute top-0 left-0 w-full h-1 bg-[#fcaf17]"></div>
        
        <div className="flex justify-between items-start mb-8">
          <div className="pt-2">
            <h1 className="text-2xl font-display font-bold text-slate-900 mb-0.5">SĄSKAITA FAKTŪRA</h1>
            <p className="text-base text-slate-600 font-medium">Serija {data.invoiceNumber}</p>
            <p className="text-xs text-slate-500 mt-0.5">Data: {format(today, 'yyyy-MM-dd')}</p>
          </div>
          <div className="pt-0">
            <img src={logoImg} alt="Logo" className="h-16 w-auto object-contain" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-6 pb-6 border-b border-slate-100">
          <div>
            <h3 className="text-[9px] font-bold text-[#fcaf17] uppercase tracking-widest mb-2">Pardavėjas</h3>
            <div className="space-y-0.5 text-xs">
              <p className="font-bold text-slate-800">{data.sellerName}</p>
              <p className="text-slate-600">Įmonės kodas: {data.sellerCompanyCode}</p>
              <p className="text-slate-600">PVM mokėtojo kodas: {data.sellerVatCode}</p>
              <p className="text-slate-600">Adresas: {data.sellerAddress}</p>
              <div className="pt-1 mt-1 border-t border-slate-50">
                <p className="text-slate-600">Bankas: {data.sellerBank}</p>
                <p className="text-slate-600">Banko kodas: {data.sellerBankCode}</p>
                <p className="text-slate-600 font-medium">a/s {data.sellerBankAccount}</p>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-[9px] font-bold text-[#fcaf17] uppercase tracking-widest mb-2">Pirkėjas</h3>
            <div className="space-y-0.5 text-xs">
              <p className="font-bold text-slate-800">{data.buyerName || "—"}</p>
              <p className="text-slate-600">Įmonės kodas: {data.buyerCompanyCode || "—"}</p>
              <p className="text-slate-600">PVM mokėtojo kodas: {data.buyerVatCode || "—"}</p>
              <p className="text-slate-600">Adresas: {data.buyerAddress || "—"}</p>
            </div>
          </div>
        </div>

        <table className="w-full mb-6">
          <thead>
            <tr className="bg-slate-50 border-y border-slate-200">
              <th className="py-2 px-2 text-left text-[9px] font-bold text-slate-500 uppercase tracking-wider w-8 text-center">Nr.</th>
              <th className="py-2 px-2 text-left text-[9px] font-bold text-slate-500 uppercase tracking-wider">Paslaugos pavadinimas</th>
              <th className="py-2 px-2 text-center text-[9px] font-bold text-slate-500 uppercase tracking-wider w-20">Kiekis, vnt.</th>
              <th className="py-2 px-2 text-right text-[9px] font-bold text-slate-500 uppercase tracking-wider w-24">Vnt. kaina</th>
              <th className="py-2 px-2 text-right text-[9px] font-bold text-slate-500 uppercase tracking-wider w-32">Kaina (be PVM)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 border-b border-slate-200">
            {data.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-400 italic text-xs">Nėra pridėtų prekių</td>
              </tr>
            ) : (
              data.items.map((item, index) => (
                <tr key={index}>
                  <td className="py-2 px-2 text-slate-500 text-[10px] text-center">{index + 1}</td>
                  <td className="py-2 px-2 text-xs font-medium text-slate-800">{item.description || "—"}</td>
                  <td className="py-2 px-2 text-[10px] text-slate-600 text-center">{item.quantity || 1}</td>
                  <td className="py-2 px-2 text-[10px] text-slate-600 text-right">{Number(item.unitPrice || 0).toFixed(2)} €</td>
                  <td className="py-2 px-2 text-right text-xs font-semibold text-slate-800 whitespace-nowrap">
                    {Number(item.priceWithoutVat || 0).toFixed(2)} €
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="flex justify-between items-start mb-6">
          <div className="flex-1 pr-8">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Apmokėjimo sąlygos</p>
            <p className="text-[10px] text-slate-700 italic">{data.paymentTerms}</p>
          </div>
          <div className="w-60 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600 px-1">
              <span>Suma be PVM:</span>
              <span className="font-medium">{data.totalWithoutVat} €</span>
            </div>
            <div className="flex justify-between text-slate-600 px-1">
              <span>PVM ({data.vatRate}%):</span>
              <span className="font-medium">{data.vatAmount} €</span>
            </div>
            <div className="flex justify-between bg-[#fcaf17]/10 text-black p-1.5 rounded font-bold text-sm mt-1">
              <span>Iš viso mokėti:</span>
              <span>{data.totalWithVat} €</span>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Suma žodžiais</p>
          <p className="text-xs font-medium text-slate-800 bg-slate-50 py-2 px-3 rounded border border-slate-100 italic">
            {data.amountInWords || "—"}
          </p>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex justify-between mb-8" style={{ height: '72px' }}>
            <div className="w-1/2 flex flex-col">
              <p className="text-[9px] font-bold text-[#fcaf17] uppercase tracking-widest mb-2">SĄSKAITĄ IŠRAŠĖ</p>
              <p className="text-xs font-bold text-slate-800 mb-1">Direktorius Vadim Liniov</p>
              <div className="mt-auto">
                <div className="border-b border-slate-300 mb-1 w-48 opacity-50"></div>
                <p className="text-[9px] text-slate-400 italic">(Pareigos, vardas, pavardė, parašas)</p>
              </div>
            </div>
            <div className="w-1/2 flex flex-col pl-8">
              <p className="text-[9px] font-bold text-[#fcaf17] uppercase tracking-widest mb-2">SĄSKAITĄ PRIĖMĖ</p>
              <div className="mt-auto">
                <div className="border-b border-slate-300 mb-1 opacity-50"></div>
                <p className="text-[9px] text-slate-400 italic">(Pareigos, vardas, pavardė, parašas)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
InvoicePreview.displayName = "InvoicePreview";