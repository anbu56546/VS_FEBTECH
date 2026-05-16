import {
  Route,
  Switch,
} from "wouter";

import {
  useEffect,
  useState,
} from "react";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import EnquiriesPage from "./sections/enquiries";
import SlidesPage from "./sections/slides";
import ServicesPage from "./sections/services";
import GalleryPage from "./sections/gallery";
import TestimonialsPage from "./sections/testimonials";
import PricingPage from "./sections/pricing";
import FaqsPage from "./sections/faqs";
import SettingsPage from "./sections/settings";
import CredentialsPage from "./sections/credentials";

import {
  Mail,
  Layers,
  Briefcase,
  Image,
  Star,
  DollarSign,
  HelpCircle,
  Settings,
} from "lucide-react";

import { Link } from "wouter";

function DashboardHome() {

  const [stats, setStats] =
    useState({
      total: 0,
      unread: 0,
      today: 0,
    });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {

    try {

      const querySnapshot =
        await getDocs(
          collection(
            db,
            "enquiries"
          )
        );

      const data: any[] = [];

      querySnapshot.forEach((doc) => {

        data.push(doc.data());

      });

      const total =
        data.length;

      const unread =
        data.filter(
          (e) => !e.isRead
        ).length;

      const today =
        data.filter((e) => {

          if (!e.createdAt)
            return false;

          const d =
            new Date(
              e.createdAt
            );

          const now =
            new Date();

          return (
            d.getDate() ===
              now.getDate() &&
            d.getMonth() ===
              now.getMonth() &&
            d.getFullYear() ===
              now.getFullYear()
          );
        }).length;

      setStats({
        total,
        unread,
        today,
      });

    } catch (error) {

      console.log(error);
    }
  }

  return (

    <div data-testid="admin-dashboard-home">

      <h1 className="text-2xl font-serif font-bold text-white mb-6">

        Dashboard

      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

        {[
          {
            label:
              "Total Enquiries",
            value:
              stats.total,
            color:
              "text-blue-400",
          },
          {
            label:
              "Unread",
            value:
              stats.unread,
            color:
              "text-[#C9A84C]",
          },
          {
            label:
              "Today",
            value:
              stats.today,
            color:
              "text-green-400",
          },
        ].map((s, i) => (

          <div
            key={i}
            className="bg-card border border-border rounded-sm p-5"
          >

            <div
              className={`text-3xl font-bold font-serif ${s.color}`}
            >

              {s.value}

            </div>

            <div className="text-sm text-muted-foreground mt-1">

              {s.label}

            </div>
          </div>
        ))}
      </div>

      <h2 className="text-base font-semibold text-white mb-3">

        Quick Access

      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">

        {[
          {
            href:
              "/vsf-admin/slides",
            label:
              "Hero Slides",
            icon: Layers,
          },
          {
            href:
              "/vsf-admin/services",
            label:
              "Services",
            icon: Briefcase,
          },
          {
            href:
              "/vsf-admin/gallery",
            label:
              "Gallery",
            icon: Image,
          },
          {
            href:
              "/vsf-admin/testimonials",
            label:
              "Testimonials",
            icon: Star,
          },
          {
            href:
              "/vsf-admin/pricing",
            label:
              "Pricing",
            icon: DollarSign,
          },
          {
            href:
              "/vsf-admin/faqs",
            label:
              "FAQs",
            icon: HelpCircle,
          },
          {
            href:
              "/vsf-admin/enquiries",
            label:
              "Enquiries",
            icon: Mail,
          },
          {
            href:
              "/vsf-admin/settings",
            label:
              "Settings",
            icon: Settings,
          },
        ].map((item) => (

          <Link
            key={item.href}
            href={item.href}
          >

            <div className="bg-card border border-border rounded-sm p-4 flex items-center gap-3 hover:border-[#C9A84C]/40 transition-colors cursor-pointer">

              <item.icon
                size={18}
                className="text-[#C9A84C]"
              />

              <span className="text-sm text-muted-foreground">

                {item.label}

              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {

  return (

    <Switch>

      <Route
        path="/vsf-admin"
        component={DashboardHome}
      />

      <Route
        path="/vsf-admin/enquiries"
        component={EnquiriesPage}
      />

      <Route
        path="/vsf-admin/slides"
        component={SlidesPage}
      />

      <Route
        path="/vsf-admin/services"
        component={ServicesPage}
      />

      <Route
        path="/vsf-admin/gallery"
        component={GalleryPage}
      />

      <Route
        path="/vsf-admin/testimonials"
        component={TestimonialsPage}
      />

      <Route
        path="/vsf-admin/pricing"
        component={PricingPage}
      />

      <Route
        path="/vsf-admin/faqs"
        component={FaqsPage}
      />

      <Route
        path="/vsf-admin/settings"
        component={SettingsPage}
      />

      <Route
        path="/vsf-admin/credentials"
        component={CredentialsPage}
      />

    </Switch>
  );
}