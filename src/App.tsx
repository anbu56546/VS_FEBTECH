import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/public/home";
import PublicLayout from "@/components/public-layout";
import AdminLogin from "@/pages/admin/login";
import AdminLayout from "@/pages/admin/layout";
import AdminDashboard from "@/pages/admin/dashboard";

import {
  useEffect,
  useState,
} from "react";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <PublicLayout><Home /></PublicLayout>} />
      <Route path="/vsf-admin-login" component={AdminLogin} />
      <Route path="/vsf-admin" component={() => <AdminLayout><AdminDashboard /></AdminLayout>} />
      <Route path="/vsf-admin/*" component={() => <AdminLayout><AdminDashboard /></AdminLayout>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {

  const [settings, setSettings] =
    useState<any>(null);

  useEffect(() => {

    async function load() {

      const snap =
        await getDoc(
          doc(
            db,
            "settings",
            "main"
          )
        );

      if (snap.exists()) {

        setSettings(
          snap.data()
        );
      }
    }

    load();

  }, []);

  return (

    <QueryClientProvider client={queryClient}>

      <TooltipProvider>

      <WouterRouter
         base={import.meta.env.BASE_URL.replace(/\/$/, "")}
>

  <Router />
</WouterRouter>

        <Toaster />

      </TooltipProvider>

    </QueryClientProvider>
  );
}

export default App;


