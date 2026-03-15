import { FileText, Trash2, Eye, Calendar, Building2, CreditCard, Edit2 } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";

import { useInvoices, useDeleteInvoice } from "@/hooks/use-invoices";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

export default function HistoryPage() {
  const { data: invoices, isLoading } = useInvoices();
  const deleteInvoice = useDeleteInvoice();

  if (isLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto h-screen overflow-y-auto">
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Sąskaitų istorija</h1>
          <p className="text-slate-500 mt-2">Visos jūsų sugeneruotos ir išsaugotos sąskaitos.</p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90 text-white shadow-sm hover:shadow-md transition-all">
          <Link href="/">
            <FileText className="w-4 h-4 mr-2" />
            Nauja sąskaita
          </Link>
        </Button>
      </div>

      {!invoices?.length ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-slate-300">
          <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">Sąskaitų nerasta</h3>
          <p className="text-slate-500 mt-1 mb-6">Jūs dar nesate išsaugoję jokių sąskaitų.</p>
          <Button asChild variant="outline">
             <Link href="/">Sukurti pirmąją</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invoices.map((invoice) => (
            <Card key={invoice.id} className="group overflow-hidden border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 hover:border-slate-300 bg-white">
              <CardHeader className="pb-4 bg-slate-50/50 border-b border-slate-100">
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="bg-white font-mono text-xs text-slate-600 border-slate-200">
                    {invoice.invoiceNumber}
                  </Badge>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Ar tikrai norite ištrinti?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Šis veiksmas yra negrįžtamas. Sąskaita {invoice.invoiceNumber} bus visam laikui pašalinta iš duomenų bazės.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Atšaukti</AlertDialogCancel>
                        <AlertDialogAction 
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => deleteInvoice.mutate(invoice.id)}
                        >
                          Ištrinti
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <CardTitle className="text-lg font-display mt-2 line-clamp-1 text-slate-800" title={invoice.buyerName}>
                  {invoice.buyerName}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center text-sm text-slate-600">
                  <Building2 className="w-4 h-4 mr-3 text-slate-400" />
                  <span className="truncate">Pardavėjas: {invoice.sellerName}</span>
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <Calendar className="w-4 h-4 mr-3 text-slate-400" />
                  Sukurta: {format(new Date(invoice.createdAt), "yyyy-MM-dd")}
                </div>
                <div className="flex items-center text-sm font-medium text-slate-900 bg-slate-50 p-2 rounded-md">
                  <CreditCard className="w-4 h-4 mr-3 text-primary" />
                  Suma: {invoice.totalWithVat} €
                </div>
              </CardContent>
              <CardFooter className="pt-2 pb-6 px-6 flex gap-2">
                <Button asChild variant="secondary" className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700">
                  <Link href={`/invoice/${invoice.id}`}>
                    <Eye className="w-4 h-4 mr-2" />
                    Peržiūra
                  </Link>
                </Button>
                <Button asChild variant="outline" className="flex-1 border-slate-200 hover:bg-slate-50 text-slate-700">
                  <Link href={`/edit/${invoice.id}`}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Koreguoti
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
