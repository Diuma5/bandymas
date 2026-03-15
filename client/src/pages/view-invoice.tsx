import { useState } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, FileOutput, Loader2 } from "lucide-react";

import { useInvoice } from "@/hooks/use-invoices";
import { InvoicePreview, type InvoicePreviewData } from "@/components/invoice-preview";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function ViewInvoicePage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: invoice, isLoading } = useInvoice(id);
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-[#fcaf17] animate-spin" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-50 gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Sąskaita nerasta</h2>
        <Button asChild variant="outline">
          <Link href="/history">Grįžti atgal</Link>
        </Button>
      </div>
    );
  }

  const previewData: InvoicePreviewData = {
    invoiceNumber: invoice.invoiceNumber,
    sellerName: invoice.sellerName,
    sellerCompanyCode: invoice.sellerCompanyCode,
    sellerVatCode: invoice.sellerVatCode,
    sellerAddress: invoice.sellerAddress,
    sellerBank: invoice.sellerBank,
    sellerBankCode: invoice.sellerBankCode,
    sellerBankAccount: invoice.sellerBankAccount,
    buyerName: invoice.buyerName,
    buyerCompanyCode: invoice.buyerCompanyCode,
    buyerVatCode: invoice.buyerVatCode,
    buyerAddress: invoice.buyerAddress,
    paymentTerms: invoice.paymentTerms,
    items: invoice.items,
    vatRate: invoice.vatRate,
    totalWithoutVat: invoice.totalWithoutVat,
    vatAmount: invoice.vatAmount,
    totalWithVat: invoice.totalWithVat,
    amountInWords: invoice.amountInWords,
    createdAt: invoice.createdAt,
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const res = await fetch(`/api/invoices/${id}/pdf`);
      if (!res.ok) throw new Error("Server error");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `saskaita_${invoice.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Atsisiųsta", description: "PDF sėkmingai sugeneruotas." });
    } catch (err) {
      console.error("PDF error:", err);
      toast({ variant: "destructive", title: "Klaida", description: "Nepavyko sugeneruoti PDF." });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50/50">
      <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <Link href="/history">
              <ArrowLeft className="h-4 w-4 text-slate-600" />
            </Link>
          </Button>
          <div className="h-4 w-[1px] bg-slate-200"></div>
          <h1 className="font-display font-semibold text-slate-800">
            Sąskaita {invoice.invoiceNumber}
          </h1>
        </div>

        <Button
          onClick={handleExportPDF}
          disabled={isExporting}
          className="bg-[#fcaf17] hover:bg-[#fcaf17]/90 text-white shadow-sm"
        >
          {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileOutput className="w-4 h-4 mr-2" />}
          Atsisiųsti PDF
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto py-12 px-4 custom-scrollbar flex justify-center bg-slate-100/50">
        <div className="shadow-2xl shadow-black/5 rounded-sm overflow-hidden bg-white border border-slate-200 relative my-auto">
          <InvoicePreview data={previewData} />
        </div>
      </main>
    </div>
  );
}
