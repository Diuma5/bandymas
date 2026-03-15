import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";

import NotFound from "@/pages/not-found";
import NewInvoicePage from "./pages/new-invoice";
import HistoryPage from "./pages/history";
import ViewInvoicePage from "./pages/view-invoice";
import { AppSidebar } from "./components/app-sidebar";

function Router() {
  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Switch>
        <Route path="/" component={NewInvoicePage} />
        <Route path="/edit/:id">
          {(params) => <NewInvoicePage key={`edit-${params?.id}`} />}
        </Route>
        <Route path="/history" component={HistoryPage} />
        <Route path="/invoice/:id" component={ViewInvoicePage} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full bg-background font-sans">
            <AppSidebar />
            <Router />
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
