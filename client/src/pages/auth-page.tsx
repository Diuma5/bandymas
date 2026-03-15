import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Lock } from "lucide-react";
import { useLogin } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import logoImg from "@assets/WideA_logotipas_1772204354616.png";

const loginSchema = z.object({
  username: z.string().min(1, "Įveskite vartotojo vardą"),
  password: z.string().min(1, "Įveskite slaptažodį"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function AuthPage() {
  const login = useLogin();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = (values: LoginValues) => {
    login.mutate(values);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="h-1 bg-[#fcaf17]" />
          <div className="p-8">
            <div className="flex flex-col items-center mb-8">
              <img src={logoImg} alt="Logo" className="h-12 w-auto object-contain mb-4" />
              <h1 className="text-xl font-bold text-slate-900">Prisijungimas</h1>
              <p className="text-xs text-slate-500 mt-1">Sąskaitų generatorius</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                        Vartotojas
                      </FormLabel>
                      <FormControl>
                        <Input
                          autoComplete="username"
                          className="bg-slate-50 border-slate-200 h-10"
                          data-testid="input-username"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                        Slaptažodis
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="current-password"
                          className="bg-slate-50 border-slate-200 h-10"
                          data-testid="input-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {login.error && (
                  <p className="text-xs text-destructive text-center bg-destructive/5 rounded p-2">
                    {login.error.message}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full bg-[#fcaf17] hover:bg-[#fcaf17]/90 text-white h-10 mt-2"
                  disabled={login.isPending}
                  data-testid="button-login"
                >
                  {login.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4 mr-2" />
                  )}
                  Prisijungti
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
