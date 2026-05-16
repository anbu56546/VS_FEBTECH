import { useEffect, useState } from "react";
import { doc, collection, onSnapshot } from "firebase/firestore";
import { Instagram, MessageCircle } from "lucide-react";

import { db } from "@/lib/firebase";

interface FooterProps {
  settings?: any;
  services?: any[];
}

export default function Footer({ settings: initialSettings, services: initialServices }: FooterProps) {
  const [settings, setSettings] = useState<any>(initialSettings ?? null);
  const [services, setServices] = useState<any[]>(initialServices ?? []);

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  }, [initialSettings]);

  useEffect(() => {
    if (initialServices) {
      setServices(initialServices);
    }
  }, [initialServices]);

  useEffect(() => {
    if (initialSettings && initialServices) {
      return;
    }

    const unsubSettings = initialSettings
      ? () => {}
      : onSnapshot(doc(db, "settings", "main"), (snapshot) => {
          if (snapshot.exists()) {
            setSettings(snapshot.data());
          }
        });

    const unsubServices = initialServices
      ? () => {}
      : onSnapshot(collection(db, "services"), (snapshot) => {
          const data: any[] = [];
          snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
          setServices(data);
        });

    return () => {
      unsubSettings();
      unsubServices();
    };
  }, [initialSettings, initialServices]);

  const companyName = settings?.companyName ?? "VS Fabtech";
  const companyTagline = settings?.companyTagline ?? "Premium Automation & Fabrication";
  const companyCity = settings?.companyCity ?? "Salem";
  const phone = settings?.companyPhone ?? "+91 96774 49453";
  const email = settings?.companyEmail ?? "info@vsfabtech.com";
  const address = settings?.companyAddress ?? "Salem, Tamil Nadu";
  const whatsappNumber = settings?.whatsappNumber ?? "919677449453";
  const instagramUrl = settings?.instagramUrl;

  const visibleServices = Array.isArray(services) ? services.filter((item) => item.visible !== false) : [];

  return (
    <footer className="bg-[#040404] border-t border-border py-12 text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="text-xl font-serif font-bold mb-3">
              <span className="text-white">{companyName.split(" ")[0]}</span>{" "}
              <span className="gold">{companyName.split(" ").slice(1).join(" ") || "Fabtech"}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{companyTagline}</p>
            <p className="text-sm text-muted-foreground mt-1">{companyCity}, Tamil Nadu</p>
          </div>

          <div>
            <div className="text-sm font-semibold text-white mb-3 tracking-wide">Services</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {visibleServices.slice(0, 6).map((service) => (
                <li key={service.id}>{service.name}</li>
              ))}
              {visibleServices.length === 0 && (
                <li>No services available yet.</li>
              )}
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold text-white mb-3 tracking-wide">Contact</div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>{phone}</div>
              <div>{email}</div>
              <div>{address}</div>
            </div>
            <div className="flex gap-3 mt-4">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:border-[#C9A84C]/50 transition-colors"
              >
                <MessageCircle size={15} className="gold" />
              </a>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:border-[#C9A84C]/50 transition-colors"
                >
                  <Instagram size={15} className="gold" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 text-center text-xs text-muted-foreground mt-10">
          &copy; {new Date().getFullYear()} {companyName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
