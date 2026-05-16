import {
  type ReactNode,
  useEffect,
  useState,
} from "react";

import {
  useLocation,
  Link,
} from "wouter";

import {
  LayoutDashboard,
  Layers,
  Briefcase,
  Image,
  Star,
  DollarSign,
  HelpCircle,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  Mail,
} from "lucide-react";

import {
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import {
  auth,
  db,
} from "@/lib/firebase";

import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  {
    href: "/vsf-admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/vsf-admin/slides",
    label: "Hero Slides",
    icon: Layers,
  },
  {
    href: "/vsf-admin/services",
    label: "Services",
    icon: Briefcase,
  },
  {
    href: "/vsf-admin/gallery",
    label: "Gallery",
    icon: Image,
  },
  {
    href: "/vsf-admin/testimonials",
    label: "Testimonials",
    icon: Star,
  },
  {
    href: "/vsf-admin/pricing",
    label: "Pricing",
    icon: DollarSign,
  },
  {
    href: "/vsf-admin/faqs",
    label: "FAQs",
    icon: HelpCircle,
  },
  {
    href: "/vsf-admin/enquiries",
    label: "Enquiries",
    icon: Mail,
  },
  {
    href: "/vsf-admin/settings",
    label: "Settings",
    icon: Settings,
  },
  {
    href: "/vsf-admin/credentials",
    label: "Credentials",
    icon: Shield,
  },
];

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {

  const [location, setLocation] =
    useLocation();

  const [loading, setLoading] =
    useState(true);

  const [user, setUser] =
    useState<any>(null);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [settings, setSettings] =
    useState<any>(null);

  useEffect(() => {

    const unsub =
      onAuthStateChanged(
        auth,
        async (u) => {

          if (!u) {

            setLocation(
              "/vsf-admin-login"
            );

            setLoading(false);

            return;
          }

          setUser(u);

          setLoading(false);
        }
      );

    return () => unsub();

  }, [setLocation]);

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

  async function handleLogout() {

    await signOut(auth);

    setLocation(
      "/vsf-admin-login"
    );
  }

  if (loading) {

    return (

      <div className="min-h-screen bg-background flex items-center justify-center">

        <div className="text-muted-foreground text-sm">
          Loading...
        </div>

      </div>
    );
  }

  if (!user)
    return null;

  return (

    <div
      className="min-h-screen bg-background flex"
      data-testid="admin-layout"
    >

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (

        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() =>
            setSidebarOpen(false)
          }
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-60 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }`}
      >

        <div className="h-14 flex items-center px-4 border-b border-sidebar-border">

          <span className="text-base font-serif font-bold">

            <span className="text-white">
              VS
            </span>

            <span className="text-[#C9A84C]">
              {" "}
              Admin
            </span>

          </span>

          <button
            className="ml-auto md:hidden"
            onClick={() =>
              setSidebarOpen(false)
            }
          >

            <X
              size={18}
              className="text-muted-foreground"
            />

          </button>
        </div>

        <nav className="flex-1 py-3 overflow-y-auto">

          {NAV_ITEMS.map((item) => {

            const isActive =
              item.exact
                ? location ===
                  item.href
                : location.startsWith(
                    item.href
                  );

            return (

              <Link
                key={item.href}
                href={item.href}
                onClick={() =>
                  setSidebarOpen(false)
                }
              >

                <div
                  className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-sm text-sm transition-colors cursor-pointer ${
                    isActive
                      ? "bg-sidebar-accent text-white font-medium"
                      : "text-sidebar-foreground/60 hover:text-white hover:bg-sidebar-accent/50"
                  }`}
                >

                  <item.icon
                    size={16}
                    className={
                      isActive
                        ? "text-[#C9A84C]"
                        : ""
                    }
                  />

                  {item.label}

                </div>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-3">

          <div className="flex items-center gap-2 px-2 mb-2">

            <div className="w-7 h-7 rounded-full bg-[#C9A84C] flex items-center justify-center text-black text-xs font-bold">

              {(
                user.email ??
                "A"
              )[0].toUpperCase()}

            </div>

            <span className="text-sm text-muted-foreground">

              {user.email}

            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-muted-foreground hover:text-white"
          >

            <LogOut
              size={14}
              className="mr-2"
            />

            Logout

          </Button>
        </div>
      </aside>

      {/* MAIN */}

      <div className="flex-1 flex flex-col min-w-0">

        <header className="h-14 border-b border-border flex items-center px-4 bg-background/95 sticky top-0 z-20">

          <button
            className="md:hidden mr-3"
            onClick={() =>
              setSidebarOpen(true)
            }
          >

            <Menu
              size={20}
              className="text-muted-foreground"
            />

          </button>

          <span className="text-sm font-semibold text-white">

            {NAV_ITEMS.find((n) =>
              n.exact
                ? location ===
                  n.href
                : location.startsWith(
                    n.href
                  )
            )?.label ??
              "Dashboard"}

          </span>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-xs text-muted-foreground hover:text-white transition-colors"
          >

            View Site

          </a>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">

          {children}

        </main>
      </div>

    </div>
  );
}