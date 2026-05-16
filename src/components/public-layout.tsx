import { type ReactNode, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { doc, collection, onSnapshot } from "firebase/firestore";
import { Instagram, MessageCircle } from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { db } from "@/lib/firebase";

export default function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [settings, setSettings] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [layoutError, setLayoutError] = useState<{ context: string; message: string; isNetwork: boolean } | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [contentState, setContentState] = useState<"enter" | "exit">("enter");
  const [displayLocation, setDisplayLocation] = useState(location);
  const { toast } = useToast();

  useEffect(() => {
    setLayoutError(null);

    const handleFirestoreError = (context: string) => (error: unknown) => {
      const message = error instanceof Error ? error.message : String(error ?? "Unknown Firebase error");
      const isNetwork = !navigator.onLine || /network|timeout|offline/i.test(message);

      console.error(`[Firebase] ${context} listener failed:`, error);
      toast({
        title: `Unable to load ${context}`,
        description: isNetwork
          ? "Network failure detected. Check your connection and retry."
          : message,
        variant: "destructive",
      });
      setLayoutError({ context, message, isNetwork });
    };

    const unsubSettings = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings(snapshot.data());
        }
      },
      handleFirestoreError("layout settings")
    );

    const unsubServices = onSnapshot(
      collection(db, "services"),
      (snapshot) => {
        const loaded: any[] = [];
        snapshot.forEach((doc) => loaded.push({ id: doc.id, ...doc.data() }));
        setServices(loaded);
      },
      handleFirestoreError("layout services")
    );

    return () => {
      unsubSettings();
      unsubServices();
    };
  }, [retryCount, toast]);

  useEffect(() => {
    if (window.history && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    return () => {
      if (window.history && "scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    };
  }, []);

  useEffect(() => {
    if (location === displayLocation) {
      return;
    }

    setContentState("exit");
    const timeout = window.setTimeout(() => {
      setDisplayLocation(location);
      setContentState("enter");
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 220);

    return () => window.clearTimeout(timeout);
  }, [location, displayLocation]);

  const whatsappNumber = settings?.whatsappNumber ?? "919677449453";
  const instagramUrl = settings?.instagramUrl;
  const companyName = settings?.companyName ?? "VS Fabtech";

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navbar settings={settings} />

      {layoutError && (
        <div className="border border-red-700 bg-[#3f0b0f] text-white px-6 py-4 mx-6 mt-6 rounded-sm flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold">Unable to load {layoutError.context}</p>
            <p className="text-sm text-muted-foreground mt-1">{layoutError.isNetwork ? "Network failure detected. Check your internet connection and retry." : layoutError.message}</p>
          </div>
          <button
            type="button"
            className="rounded-sm border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition"
            onClick={() => setRetryCount((current) => current + 1)}
          >
            Retry
          </button>
        </div>
      )}

      <main
        className={`relative transition-all duration-300 ease-out ${contentState === "enter" ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}
        key={displayLocation}
      >
        {children}
      </main>

      <Footer settings={settings} services={services} />

      {settings?.whatsappFloatVisible !== false && (
        <a
          href={`https://wa.me/${whatsappNumber}?text=Hi%20${encodeURIComponent(companyName)}%2C%20I%20would%20like%20to%20enquire%20about%20your%20services.`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        >
          <MessageCircle size={26} className="text-white" />
        </a>
      )}

      {instagramUrl && settings?.instagramFloatVisible && (
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-24 right-6 z-40 w-14 h-14 rounded-full bg-pink-600 shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        >
          <Instagram size={24} className="text-white" />
        </a>
      )}

    </div>
  );
}
