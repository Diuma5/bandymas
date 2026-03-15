import { useState, useRef, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Plus, Trash2, FileOutput, Loader2, Save } from "lucide-react";
import { useParams, useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

import { useCreateInvoice, useInvoice, useUpdateInvoice } from "@/hooks/use-invoices";
import { InvoicePreview, type InvoicePreviewData } from "@/components/invoice-preview";
import { numberToWordsLithuanianCurrency } from "@/lib/number-to-words";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z.object({
  invoiceNumber: z.string().min(1, "Įveskite sąskaitos numerį"),
  sellerName: z.string().min(1),
  sellerCompanyCode: z.string().min(1),
  sellerVatCode: z.string().min(1),
  sellerAddress: z.string().min(1),
  sellerBank: z.string().min(1),
  sellerBankCode: z.string().min(1),
  sellerBankAccount: z.string().min(1),
  buyerName: z.string().min(1, "Įveskite pirkėjo pavadinimą"),
  buyerCompanyCode: z.string().min(1, "Įveskite pirkėjo kodą"),
  buyerVatCode: z.string().min(1, "Įveskite PVM kodą"),
  buyerAddress: z.string().min(1, "Įveskite adresą"),
  invoiceDate: z.string().min(1, "Pasirinkite datą"),
  paymentTerms: z.string().min(1),
  customFields: z.array(z.object({
    label: z.string(),
    value: z.string()
  })).default([]),
  vatRate: z.coerce.number().default(21),
  items: z.array(z.object({
    description: z.string().min(1, "Aprašymas būtinas"),
    quantity: z.coerce.number().min(1).default(1),
    unitPrice: z.coerce.number().min(0).default(0),
    priceWithoutVat: z.coerce.number().min(0)
  })).min(1, "Pridėkite bent vieną prekę")
});

type FormValues = z.infer<typeof formSchema>;

const DEFAULT_DATA: FormValues = {
  invoiceDate: format(new Date(), "yyyy-MM-dd"),
  invoiceNumber: "IDE Nr. 000221",
  sellerName: "MB \"Dualis idea\"",
  sellerCompanyCode: "304396347",
  sellerVatCode: "LT100010462911",
  sellerAddress: "V. Pietario g. 8-73, LT-03125 Vilnius",
  sellerBank: "AB SEB BANKAS",
  sellerBankCode: "70440",
  sellerBankAccount: "LT69 7044 0600 0812 0278",
  buyerName: "UAB \"NORFOS MAŽMENA\"",
  buyerCompanyCode: "110778328",
  buyerVatCode: "LT107783219",
  buyerAddress: "Savanorių pr. 176, Vilnius",
  paymentTerms: "Sąskaitos apmokėjimas per 30 kalendorinių dienų",
  customFields: [],
  vatRate: 21,
  items: [{ description: '2026 kulinarija - "Klasikiniai skoniai", 1 psl. dizaino projektas', quantity: 1, unitPrice: 350.00, priceWithoutVat: 350.00 }]
};

export default function NewInvoicePage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const params = useParams();
  const editingId = params.id ? parseInt(params.id) : null;
  const { data: existingInvoice, isLoading: isLoadingInvoice } = useInvoice(editingId || 0);
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();

  const previewRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isCustomPayment, setIsCustomPayment] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_DATA
  });

  useEffect(() => {
    if (editingId && existingInvoice) {
      form.reset({
        ...existingInvoice,
        items: existingInvoice.items as any,
        customFields: (existingInvoice.customFields as any) || []
      });
      if (
        existingInvoice.paymentTerms &&
        !["Sąskaitos apmokėjimas per 30 kalendorinių dienų", "Sąskaitos apmokėjimas per 5 darbo dienas"].includes(existingInvoice.paymentTerms)
      ) {
        setIsCustomPayment(true);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId, existingInvoice]);

  const { fields: itemFields, append: appendItem, remove: removeItem } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchedValues = form.watch();

  const totalWithoutVatNum = watchedValues.items?.reduce((sum, item) => sum + (Number(item.priceWithoutVat) || 0), 0) || 0;
  const vatAmountNum = totalWithoutVatNum * ((watchedValues.vatRate || 21) / 100);
  const totalWithVatNum = totalWithoutVatNum + vatAmountNum;

  const calculatedStrings = {
    totalWithoutVat: totalWithoutVatNum.toFixed(2),
    vatAmount: vatAmountNum.toFixed(2),
    totalWithVat: totalWithVatNum.toFixed(2),
    amountInWords: numberToWordsLithuanianCurrency(totalWithVatNum)
  };

  const previewData: InvoicePreviewData = {
    ...watchedValues,
    items: watchedValues.items as any || [],
    ...calculatedStrings,
    invoiceDate: watchedValues.invoiceDate,
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const payload = {
        ...watchedValues,
        items: watchedValues.items || [],
        ...calculatedStrings,
      };
      const res = await fetch("/api/pdf/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Server error");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `saskaita_${watchedValues.invoiceNumber || "nauja"}.pdf`;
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

  const onSubmit = (data: FormValues) => {
    const payload = {
      ...data,
      ...calculatedStrings,
    };

    if (editingId) {
      updateInvoice.mutate({ id: editingId, data: payload }, {
        onSuccess: () => {
          toast({ title: "Atnaujinta", description: "Sąskaita sėkmingai atnaujinta." });
          setLocation("/history");
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Klaida", description: err.message });
        }
      });
    } else {
      createInvoice.mutate(payload, {
        onSuccess: () => {
          toast({ title: "Išsaugota", description: "Sąskaita pridėta į istoriją." });
          setLocation("/history");
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Klaida", description: err.message });
        }
      });
    }
  };

  const updateItemPrice = (index: number) => {
    const qty = form.getValues(`items.${index}.quantity`) || 0;
    const price = form.getValues(`items.${index}.unitPrice`) || 0;
    form.setValue(`items.${index}.priceWithoutVat`, Number((qty * price).toFixed(2)));
  };

  if (editingId && isLoadingInvoice) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50/50">
        <div className="w-[500px] space-y-4 p-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50/50 overflow-hidden">
      <div className="w-full lg:w-[500px] xl:w-[600px] flex flex-col border-r border-slate-200 bg-white shadow-sm z-10">
        <div className="p-6 border-b border-slate-100 bg-white/80 backdrop-blur sticky top-0 z-20 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">
              {editingId ? "Koreguoti sąskaitą" : "Nauja sąskaita"}
            </h1>
            <p className="text-xs text-slate-500 mt-1">Užpildykite duomenis generatoriui.</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pb-12">

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="invoiceNumber"
                    render={({ field }) => (
                      <FormItem>
                        <Label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Sąskaitos numeris</Label>
                        <FormControl>
                          <Input placeholder="Pvz. SER Nr. 001" className="bg-slate-50 border-slate-200 h-9" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="invoiceDate"
                    render={({ field }) => (
                      <FormItem>
                        <Label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Sąskaitos data</Label>
                        <FormControl>
                          <Input type="date" className="bg-slate-50 border-slate-200 h-9" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator className="bg-slate-100" />

              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-3 p-4 bg-slate-50 rounded border border-slate-100">
                  <h3 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider flex items-center gap-2">Pardavėjas (Fiksuota)</h3>
                  <div className="grid grid-cols-1 gap-1 text-[11px] text-slate-600">
                    <p><span className="text-slate-400">Pavadinimas:</span> {watchedValues.sellerName}</p>
                    <p><span className="text-slate-400">Įm. kodas:</span> {watchedValues.sellerCompanyCode}</p>
                    <p><span className="text-slate-400">Bankas:</span> {watchedValues.sellerBank}</p>
                    <p><span className="text-slate-400">A/S:</span> {watchedValues.sellerBankAccount}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider">Pirkėjas</h3>
                  <FormField
                    control={form.control}
                    name="buyerName"
                    render={({ field }) => (
                      <FormItem>
                        <Label className="text-[10px] text-slate-400 uppercase">Pavadinimas</Label>
                        <FormControl>
                          <Input className="bg-slate-50 border-slate-200 h-9" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="buyerCompanyCode"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-[10px] text-slate-400 uppercase">Įm. kodas</Label>
                          <FormControl>
                            <Input className="bg-slate-50 border-slate-200 h-9" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="buyerVatCode"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-[10px] text-slate-400 uppercase">PVM kodas</Label>
                          <FormControl>
                            <Input className="bg-slate-50 border-slate-200 h-9" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="buyerAddress"
                    render={({ field }) => (
                      <FormItem>
                        <Label className="text-[10px] text-slate-400 uppercase">Adresas</Label>
                        <FormControl>
                          <Input className="bg-slate-50 border-slate-200 h-9" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator className="bg-slate-100" />

              <div className="space-y-4">
                <h3 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider">Apmokėjimo terminas</h3>
                <div className="flex gap-2">
                  <Select
                    onValueChange={(val) => {
                      if (val === "custom") {
                        setIsCustomPayment(true);
                        form.setValue("paymentTerms", "");
                      } else {
                        setIsCustomPayment(false);
                        form.setValue("paymentTerms", val);
                      }
                    }}
                    value={isCustomPayment ? "custom" : watchedValues.paymentTerms}
                  >
                    <SelectTrigger className="bg-slate-50 border-slate-200 h-9 flex-1">
                      <SelectValue placeholder="Pasirinkite terminą" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sąskaitos apmokėjimas per 30 kalendorinių dienų">Per 30 dienų</SelectItem>
                      <SelectItem value="Sąskaitos apmokėjimas per 5 darbo dienas">Per 5 darbo dienas</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                  {isCustomPayment && (
                    <Input
                      className="bg-slate-50 border-slate-200 h-9 flex-[2]"
                      placeholder="Įrašykite savo tekstą..."
                      value={watchedValues.paymentTerms}
                      onChange={(e) => form.setValue("paymentTerms", e.target.value)}
                    />
                  )}
                </div>
              </div>

              <Separator className="bg-slate-100" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-[10px] uppercase tracking-wider">Paslaugos</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => appendItem({ description: "", quantity: 1, unitPrice: 0, priceWithoutVat: 0 })}
                    className="h-7 text-[10px] border-dashed text-[#fcaf17] hover:bg-[#fcaf17]/5"
                  >
                    <Plus className="w-2.5 h-2.5 mr-1" /> Pridėti
                  </Button>
                </div>

                <div className="space-y-3">
                  {itemFields.map((field, index) => (
                    <div key={field.id} className="p-3 bg-slate-50/50 rounded border border-slate-100 relative group space-y-2">
                      <FormField
                        control={form.control}
                        name={`items.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Paslaugos pavadinimas" className="bg-white border-slate-200 h-8 text-xs" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <FormField
                          control={form.control}
                          name={`items.${index}.quantity`}
                          render={({ field }) => (
                            <FormItem>
                              <Label className="text-[9px] text-slate-400 uppercase">Kiekis</Label>
                              <FormControl>
                                <Input type="number" className="bg-white border-slate-200 h-7 text-xs" {...field} onChange={e => { field.onChange(e); updateItemPrice(index); }} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`items.${index}.unitPrice`}
                          render={({ field }) => (
                            <FormItem>
                              <Label className="text-[9px] text-slate-400 uppercase">Kaina €</Label>
                              <FormControl>
                                <Input type="number" step="0.01" className="bg-white border-slate-200 h-7 text-xs" {...field} onChange={e => { field.onChange(e); updateItemPrice(index); }} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <div className="flex flex-col">
                          <Label className="text-[9px] text-slate-400 uppercase mb-1">Be PVM</Label>
                          <div className="h-7 flex items-center px-2 bg-slate-100/50 rounded text-[11px] font-medium text-slate-700">
                            {watchedValues.items?.[index]?.priceWithoutVat?.toFixed(2) || "0.00"} €
                          </div>
                        </div>
                      </div>
                      <Button type="button" variant="ghost" size="icon" className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-white shadow-sm border border-slate-100 text-slate-400 opacity-0 group-hover:opacity-100" onClick={() => removeItem(index)}>
                        <Trash2 className="h-2.5 w-2.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

            </form>
          </Form>
        </div>

        <div className="p-4 border-t border-slate-200 bg-white mt-auto flex gap-3">
          <Button
            className="flex-1 bg-[#fcaf17] hover:bg-[#fcaf17]/90 text-white shadow-sm transition-all"
            onClick={form.handleSubmit(onSubmit)}
            disabled={createInvoice.isPending || updateInvoice.isPending}
          >
            {(createInvoice.isPending || updateInvoice.isPending) ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {editingId ? "Atnaujinti" : "Išsaugoti"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="flex-1 border-slate-300 transition-all"
            onClick={handleExportPDF}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileOutput className="w-4 h-4 mr-2" />}
            PDF
          </Button>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-slate-100/50 items-center justify-center p-4 overflow-y-auto custom-scrollbar relative">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-50"></div>
        <div className="relative shadow-2xl shadow-black/5 rounded-sm my-auto py-12">
          <InvoicePreview ref={previewRef} data={previewData} />
        </div>
      </div>
    </div>
  );
}
