import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import Navbar from "@/components/navbar";
import Seo from "@/components/seo";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ChevronLeft, ChevronRight, Star, Phone, Mail, MapPin, MessageCircle, Instagram, Check } from "lucide-react";
import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
const enquirySchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string()
    .min(10, "Valid phone number required")
    .regex(/^\+?[0-9\s\-]{10,20}$/, "Enter a valid phone number"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  service: z.string().optional(),
  message: z.string().min(10, "Please describe your requirement"),
  whatsappRedirect: z.preprocess((value) => value === "true" || value === true, z.boolean()).optional(),
  botField: z.string().optional(),
});
type EnquiryForm = z.infer<typeof enquirySchema>;

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function Home() {
  const [galleryCategory, setGalleryCategory] = useState("All");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [firebaseError, setFirebaseError] = useState<{
    context: string;
    message: string;
    isNetwork: boolean;
  } | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const { toast } = useToast();
  useScrollReveal();
  const [settings, setSettings] = useState<any>({});
  console.log("SETTINGS =", settings);
  const [slides, setSlides] = useState<any[]>([]);

  const [services, setServices] = useState<any[]>([]);

  const [gallery, setGallery] = useState<any[]>([]);

  const [categories, setCategories] = useState<any[]>([]);

  const [testimonials, setTestimonials] = useState<any[]>([]);

  const [pricing, setPricing] = useState<any[]>([]);

  const [faqs, setFaqs] = useState<any[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [galleryCarouselApi, setGalleryCarouselApi] = useState<any>(null);
  const [loadedGalleryImages, setLoadedGalleryImages] = useState<Record<string, boolean>>({});
  const [heroCarouselApi, setHeroCarouselApi] = useState<any>(null);
  const [heroPause, setHeroPause] = useState(false);
  const [loadedHeroImages, setLoadedHeroImages] = useState<Record<string, boolean>>({});
  const [loadedHeroFallback, setLoadedHeroFallback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitCooldown, setSubmitCooldown] = useState(0);


  const getImageUrl = (
  item: any
): string | undefined => {

  if (!item) return undefined;

  // DIRECT STRING

  if (typeof item === "string") {

    return item;
  }

  // POSSIBLE IMAGE FIELDS

  const possibleFields = [

    "imageUrl",
    "image",
    "url",
    "src",
    "photo",
    "photoUrl",
    "secure_url",
    "cloudinaryUrl",
    "thumbnail",
    "banner",
  ];

  for (const field of possibleFields) {

    const value = item[field];

    // STRING URL

    if (
      typeof value === "string"
      && value.trim().startsWith("http")
    ) {

      return value.trim();
    }

    // OBJECT URL

    if (
      typeof value === "object" &&
      value !== null
    ) {

      if (
        typeof value.secure_url ===
        "string"
      ) {

        return value.secure_url;
      }

      if (
        typeof value.url ===
        "string"
      ) {

        return value.url;
      }
    }
  }

  // DEEP SEARCH

  for (const key in item) {

    const value = item[key];

    if (
      typeof value === "string" &&
      value.startsWith("http")
    ) {

      return value;
    }

    if (
      typeof value === "object" &&
      value !== null
    ) {

      if (
        typeof value.secure_url ===
        "string"
      ) {

        return value.secure_url;
      }

      if (
        typeof value.url ===
        "string"
      ) {

        return value.url;
      }
    }
  }

  return undefined;
};

  const visibleSlides = Array.isArray(slides) ? slides.filter((s) => s.visible !== false) : [];
  const visibleServices = Array.isArray(services) ? services.filter((s) => s.visible !== false) : [];
  const visibleGallery = Array.isArray(gallery) ? gallery.filter((g) => g.visible !== false) : [];
const normalizeCategory = (
  value: any
) => {

  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
};

const filteredGallery =
  normalizeCategory(
    galleryCategory
  ) === "all"

    ? visibleGallery

    : visibleGallery.filter(
        (g) => {

          return (
            normalizeCategory(
              g.category
            ) ===
            normalizeCategory(
              galleryCategory
            )
          );
        }
      );
console.log(
  "FILTER DEBUG",
  {
    selected: galleryCategory,
    categories,
    gallery: visibleGallery.map((g) => ({
      title: g.title,
      category: g.category,
    })),
    filtered: filteredGallery,
  }
);
  useEffect(() => {
    if (visibleSlides.length === 0) {
      console.log("HERO SLIDES: no visible slides");
      return;
    }

    console.log(
      "HERO SLIDES:",
      visibleSlides.map((slide) => ({
        id: slide.id,
        imageUrl: getImageUrl(slide),
        rawImageUrl: slide.imageUrl ?? slide.image ?? slide.url ?? slide.src,
      }))
    );
  }, [visibleSlides]);
  const visiblePricing = Array.isArray(pricing) ? pricing.filter((p) => p.visible !== false) : [];
  const visibleFaqs = Array.isArray(faqs) ? faqs.filter((f) => f.visible !== false) : [];

 useEffect(() => {
  setFirebaseError(null);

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

    setFirebaseError({ context, message, isNetwork });
  };

const unsubSettings = onSnapshot(
  doc(db, "settings", "main"),
  (snapshot) => {

    console.log("SETTINGS DOC =", snapshot.data());

    if (snapshot.exists()) {

      setSettings({
        id: snapshot.id,
        ...snapshot.data(),
      });
    }
  }
);

  const unsubSlides = onSnapshot(
    collection(db, "slides"),
    (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setSlides(
      data.sort(
      (a, b) =>
      (a.sortOrder || 0) -
      (b.sortOrder || 0)
  )
);
    },
    handleFirestoreError("slides")
  );

  const unsubServices = onSnapshot(
    collection(db, "services"),
    (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setServices(
            data.sort(
          (a, b) =>
            (a.sortOrder || 0) -
            (b.sortOrder || 0)
        )
    );
    },
    handleFirestoreError("services")
  );

  const unsubGallery = onSnapshot(
    collection(db, "gallery"),
    (snapshot) => {
      const data: any[] = [];
      const cats = new Set<string>();
      snapshot.forEach((doc) => {
        const item = { id: doc.id, ...doc.data() };
        data.push(item);
        if ((item as any).category) {
          cats.add((item as any).category);
        }
      });
      setGallery(
       data.sort(
       (a, b) =>
       (a.sortOrder || 0) -
       (b.sortOrder || 0)
        )
       );
      setCategories(
      Array.from(cats).map((c) =>
      String(c).trim()
      )
);
    },
    handleFirestoreError("gallery")
  );

  const unsubTestimonials = onSnapshot(
    collection(db, "testimonials"),
    (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setTestimonials(data);
    },
    handleFirestoreError("testimonials")
  );

  const unsubPricing = onSnapshot(
    collection(db, "pricing"),
    (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setPricing(data);
    },
    handleFirestoreError("pricing")
  );

  const unsubFaqs = onSnapshot(
    collection(db, "faqs"),
    (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setFaqs(data);
    },
    handleFirestoreError("faqs")
  );

  return () => {
    unsubSettings();
    unsubSlides();
    unsubServices();
    unsubGallery();
    unsubTestimonials();
    unsubPricing();
    unsubFaqs();
  };
}, [retryCount, toast]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      toast({
        title: "Connection restored",
        description: "Firebase sync should resume automatically.",
      });

      if (firebaseError?.isNetwork) {
        setFirebaseError(null);
      }
    };

    const handleOffline = () => {
      setIsOffline(true);
      setFirebaseError({
        context: "network",
        message: "You are currently offline.",
        isNetwork: true,
      });
      toast({
        title: "Offline mode",
        description: "No network connection detected. Some content may be unavailable.",
        variant: "destructive",
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [toast, firebaseError]);

  useEffect(() => {
    if (galleryCarouselApi) {
      galleryCarouselApi.scrollTo(activeGalleryIndex);
    }
  }, [activeGalleryIndex, galleryCarouselApi]);

  useEffect(() => {
    if (!heroCarouselApi || visibleSlides.length <= 1) {
      return;
    }

    const onSelect = () => {
      setCurrentSlide(heroCarouselApi.selectedScrollSnap());
    };

    heroCarouselApi.on("select", onSelect);
    onSelect();

    return () => {
      heroCarouselApi.off("select", onSelect);
    };
  }, [heroCarouselApi, visibleSlides.length]);

  useEffect(() => {
    if (!heroCarouselApi || visibleSlides.length <= 1 || heroPause) {
      return;
    }

    const autoplay = setInterval(() => {
      heroCarouselApi.scrollNext();
    }, 6000);

    return () => clearInterval(autoplay);
  }, [heroCarouselApi, visibleSlides.length, heroPause]);


  const form = useForm<EnquiryForm>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", phone: "", email: "", service: "", message: "" },
  });

  async function onSubmit(
  values: EnquiryForm
) {

  try {

    await addDoc(
      collection(
        db,
        "enquiries"
      ),
      {
        name:
          values.name,

        phone:
          values.phone,

        email:
          values.email || "",

        service:
          values.service || "",

        message:
          values.message,

        isRead: false,

        createdAt:
          Date.now(),
      }
    );

    toast({
      title:
        "Enquiry Sent!",
      description:
        "We'll get back to you soon.",
    });

    form.reset();

  } catch (error) {

    console.log(error);

    toast({
      title:
        "Error",
      description:
        "Failed to submit enquiry.",
      variant:
        "destructive",
    });
  }
}

  const companyName = settings?.companyName ?? "VS Fabtech";
  const seoTitle = `${companyName} | Industrial Fabrication & Automation`;
  const seoDescription = settings?.metaDescription ?? "VS Fabtech delivers premium metal fabrication, automated gates, and industrial repair services for commercial and residential projects.";
  const seoImage = settings?.ogImageUrl ?? "/opengraph.jpg";
  const seoUrl = typeof window !== "undefined" ? window.location.href : undefined;
  const phone = settings?.companyPhone ?? "+91 96774 49453";
  const email = settings?.companyEmail ?? "info@vsfabtech.com";
  const address = settings?.companyAddress ?? "Salem, Tamil Nadu";
  const whatsappNumber = settings?.whatsappNumber ?? "919677449453";
  
  const marqueeItems = settings?.marqueeItems?.split("|").filter(Boolean) ?? [
    "Automatic Gates", "Automatic Doors", "Designer Pergolas", "Elevation Works", "Steel Fabrication", "Premium Quality", "5+ Years Experience", "150+ Projects"
  ];

  function scrollTo(id: string) {
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
         <div className="min-h-screen bg-background text-foreground overflow-x-hidden overflow-y-auto pt-20">
        <Navbar settings={settings || {}} />
      <Seo
        title={seoTitle}
        description={seoDescription}
        url={seoUrl}
        image={seoImage}
      />
      <style>{`
        .reveal {
            opacity: 1;
            transform: translateY(0);
            transition: opacity 0.7s ease, transform 0.7s ease;
          }
        .reveal.revealed { opacity: 1; transform: translateY(0); }
        .reveal-delay-1 { transition-delay: 0.1s; }
        .reveal-delay-2 { transition-delay: 0.2s; }
        .reveal-delay-3 { transition-delay: 0.3s; }
        .reveal-delay-4 { transition-delay: 0.4s; }
        .marquee-track { display: flex; animation: marquee 30s linear infinite; width: max-content; }
        .marquee-track:hover { animation-play-state: paused; }
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .gold { color: #C9A84C; }
        .gold-bg { background-color: #C9A84C; }
        .gold-border { border-color: #C9A84C; }
        .hero-overlay { background: linear-gradient(to right, rgba(8,8,8,0.85) 40%, rgba(8,8,8,0.3) 100%); }
        .animate-fade-in-up { animation: fadeInUp 0.85s ease both; }
        .animate-fade-delay { animation-delay: 0.15s; }
        .animate-pop-in { animation: popIn 0.75s ease both; }
        .animate-pop-delay { animation-delay: 0.2s; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
        .gallery-img:hover img { transform: scale(1.08); }
        .gallery-img img { transition: transform 0.5s ease; }

            @keyframes slowZoom {
              0% {
                transform: scale(1);
              }

              100% {
                transform: scale(1.08);
              }
            }

      `}</style>

      {firebaseError && (
        <div className="border border-red-700 bg-[#3f0b0f] text-white px-6 py-4 mx-6 mt-6 rounded-sm flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold">Unable to load {firebaseError.context}</p>
            <p className="text-sm text-muted-foreground mt-1">{firebaseError.isNetwork ? "Network failure detected. Check your internet connection and retry." : firebaseError.message}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => setRetryCount((current) => current + 1)}>
              Retry
            </Button>
            <Button variant="ghost" onClick={() => setFirebaseError(null)}>
              Dismiss
            </Button>
          </div>
        </div>
      )}


{/*------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ */}
    
      {/* Hero Slider */}
      <section
        id="hero"
        className="relative h-screen min-h-[600px] overflow-hidden"
        onMouseEnter={() => setHeroPause(true)}
        onMouseLeave={() => setHeroPause(false)}
        data-testid="section-hero"
      >
        {visibleSlides.length > 0 ? (
          <Carousel
            setApi={setHeroCarouselApi}
            opts={{
              loop: true,
              containScroll: "trimSnaps",
              align: "start",
            }}
            className="absolute inset-0 h-full"
          >
<CarouselContent className="h-screen">

  {visibleSlides.map((slide) => {

    const slideImageUrl =
      getImageUrl(slide)?.trim() ||
      "https://placehold.co/1600x900/111111/FFFFFF?text=VS+Fabtech";

    return (

        <CarouselItem
          key={slide.id}
          className="
          relative
          min-w-full
          h-screen
          overflow-hidden
          "
        >

        <div className="absolute inset-0">

          <img
            src={slideImageUrl}
            alt={slide.title || "Slide"}
            loading="eager"
            className="
              w-full
              h-full
              object-cover
            "
            onError={(e) => {

              console.log(
                "SLIDE IMAGE FAILED:",
                slideImageUrl
              );

              e.currentTarget.src =
                "https://placehold.co/1600x900/111111/FFFFFF?text=VS+Fabtech";
            }}
          />

          {/* DARK OVERLAY */}
          <div className="absolute inset-0 bg-black/55" />

          {/* PREMIUM GRADIENT */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

        </div>

      </CarouselItem>

    );
  })}

</CarouselContent>
          </Carousel>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-background via-[#0d0d0d] to-[#111]" />
        )}

          <div className="relative z-30 h-full flex flex-col justify-center px-8 md:px-16 max-w-7xl mx-auto">
          <div
            key={visibleSlides[currentSlide]?.id ?? "hero-copy"}className="space-y-6 z-30 relative max-w-3xl animate-fade-in-up"> 
            {settings?.heroBadgeText && (
              <div className="inline-flex items-center gap-2 mb-6 opacity-0 animate-pop-in">
                <span className="w-8 h-px gold-bg" />
                <span className="text-xs font-semibold tracking-widest uppercase gold" data-testid="text-hero-badge">
                  {settings.heroBadgeText}
                </span>
              </div>
            )}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-tight text-white drop-shadow-2xl tracking-tight">
              {visibleSlides[currentSlide]?.title ?? settings?.heroTitle ?? "Premium Gates & Automation"}
            </h1>
            {(visibleSlides[currentSlide]?.subtitle ?? settings?.heroSubtitle) && (
              <p className="mt-4 text-lg md:text-xl text-white/70 max-w-xl opacity-0 animate-fade-in-up animate-fade-delay">
                {visibleSlides[currentSlide]?.subtitle ?? settings?.heroSubtitle}
              </p>
            )}
            <div className="mt-20 flex flex-wrap gap-4 opacity-0 animate-pop-in animate-pop-delay">
              <button
                type="button"
                onClick={() => {scrollTo("#gallery");}}
                className="
                        gold-bg
                        text-black
                        px-8
                        py-4
                        font-bold
                        rounded-full
                        hover:scale-105
                        transition-all
                        duration-300
                        shadow-2xl
                        text-sm
                        tracking-wide
                        "
              >
                {settings?.heroPrimaryBtn ?? "Explore Our Work"}
              </button>
              <button
                type="button"
                onClick={() => {scrollTo("#contact");}}
               className="
                            border
                            border-white/30
                            bg-white/10
                            backdrop-blur-md
                            text-white
                            px-8
                            py-4
                            font-bold
                            rounded-full
                            hover:bg-white/20
                            transition-all
                            duration-300
                            text-sm
                            tracking-wide
                            "
                data-testid="button-hero-secondary"
              >
                {settings?.heroSecondaryBtn ?? "Get Free Quote"}
              </button>
            </div>
          </div>
        </div>

        {visibleSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => heroCarouselApi?.scrollPrev()}
              className="
                    absolute
                    left-6
                    top-1/2
                    -translate-y-1/2
                    z-30
                    bg-white/10
                    backdrop-blur-md
                    hover:bg-white/20
                    text-white
                    p-3
                    rounded-full
                    transition-all
                    duration-300
                    border
                    border-white/20
                    "
              data-testid="button-slide-prev"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => heroCarouselApi?.scrollNext()}
              className="
                        absolute
                        right-6
                        top-1/2
                        -translate-y-1/2
                        z-30
                        bg-white/10
                        backdrop-blur-md
                        hover:bg-white/20
                        text-white
                        p-3
                        rounded-full
                        transition-all
                        duration-300
                        border
                        border-white/20
                        "
              data-testid="button-slide-next"
            >
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex gap-2">
              {visibleSlides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentSlide(i)}
                  className={`h-2 rounded-full transition-all duration-500 ${
                      i === currentSlide
                        ? "bg-[#C9A84C] w-10 shadow-[0_0_20px_rgba(201,168,76,0.9)]"
                        : "bg-white/40 w-2"
                    }`}
                  data-testid={`button-slide-dot-${i}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Marquee */}
      <div className="border-y border-border bg-[#0a0a0a] py-3 overflow-hidden">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="flex items-center gap-6 px-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full gold-bg flex-shrink-0" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      {settings?.aboutStatsVisible !== false && (
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 reveal">
            {[
              { label: settings?.stats1Label ?? "Projects Done", value: settings?.stats1Value ?? "150+" },
              { label: settings?.stats2Label ?? "Happy Clients", value: settings?.stats2Value ?? "120+" },
              { label: settings?.stats3Label ?? "Years Experience", value: settings?.stats3Value ?? "5+" },
              { label: settings?.stats4Label ?? "Cities Served", value: settings?.stats4Value ?? "10+" },
            ].map((stat, i) => (
              <div key={i} className="text-center" data-testid={`stat-${i}`}>
                <div className="text-3xl md:text-4xl font-serif font-bold gold">{stat.value}</div>
                <div className="mt-1 text-sm text-muted-foreground tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Services */}
      <section id="services" className="py-20 bg-background" data-testid="section-services">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14 reveal">
            <span className="text-xs font-semibold tracking-widest uppercase gold">What We Do</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-white">Our Services</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">Premium fabrication and automation solutions crafted to elevate your property.</p>
          </div>
          <Carousel
  opts={{
    align: "start",
    loop: true,
  }}
  className="w-full"
>

  <CarouselContent className="-ml-4">

    {visibleServices.map((service, i) => (

      <CarouselItem
        key={service.id}
        className="
        pl-4
        basis-[85%]
        sm:basis-[70%]
        md:basis-[50%]
        lg:basis-[33%]
        "
      >

        <div
          className="
          group
          relative
          overflow-hidden
          rounded-[28px]
          border
          border-white/10
          bg-black
          h-[420px]
          "
        >

          <img
            src={getImageUrl(service)}
            alt={service.name}
            className="
            absolute
            inset-0
            w-full
            h-full
            object-cover
            transition-all
            duration-700
            group-hover:scale-110
            "
          />

          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 z-20">

            {service.featured && (

              <Badge className="mb-4 bg-[#C9A84C] text-black border-0">
                Featured
              </Badge>

            )}

            <h3 className="text-2xl font-bold text-white mb-3">
              {service.name}
            </h3>

            <p className="text-sm text-white/70 line-clamp-3 mb-4">
              {service.description}
            </p>

            {service.priceLabel && (

              <div className="text-[#C9A84C] font-bold text-lg">
                {service.priceLabel}
              </div>

            )}

          </div>

        </div>

      </CarouselItem>

    ))}

  </CarouselContent>

  <CarouselPrevious
    className="
    !left-2
    bg-white/10
    backdrop-blur-md
    border-white/20
    text-white
    hover:bg-white/20
    "
  />

  <CarouselNext
    className="
    !right-2
    bg-white/10
    backdrop-blur-md
    border-white/20
    text-white
    hover:bg-white/20
    "
  />

</Carousel>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="py-20 bg-[#050505]" data-testid="section-gallery">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10 reveal">
            <span className="text-xs font-semibold tracking-widest uppercase gold">Our Work</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-white">Project Gallery</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-10 reveal">
            {[
  "All",
  ...new Set(
    categories.map((c) =>
      String(c).trim()
    )
  ),
].map((cat) => (
              <button key={String(cat)
  .trim()
  .charAt(0)
  .toUpperCase() +
  String(cat)
    .trim()
    .slice(1)
    .toLowerCase()} type="button" onClick={() => setGalleryCategory(cat)} className={`px-4 py-1.5 text-sm rounded-sm border transition-colors ${
  normalizeCategory(galleryCategory) ===
  normalizeCategory(cat) ? "gold-bg text-black border-transparent font-semibold" : "border-border text-muted-foreground hover:border-[#C9A84C]/50 hover:text-white"}`} data-testid={`button-gallery-cat-${cat}`}>
                {cat}
              </button>
            ))}
          </div>
          {filteredGallery.length > 0 ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10">
              {filteredGallery.map((item, i) => (
                <div
  key={item.id}
  onClick={() => {
    setActiveGalleryIndex(i);
    setLightboxOpen(true);
  }}
  className={`
    reveal
    reveal-delay-${(i % 4) + 1}
    group
    mb-4
    w-full
    cursor-pointer
    overflow-hidden
    rounded-3xl
    border
    border-border
    bg-card
    shadow-black/10
    transition-all
    duration-500
    hover:-translate-y-1
    hover:shadow-xl
  `}
  data-testid={`img-gallery-${item.id}`}
>
                  <div className="relative w-full h-[320px] overflow-hidden bg-slate-950 rounded-2xl block">
                    {getImageUrl(item) ? (
                 <img
  src={getImageUrl(item)?.trim()}
  alt={item.title || "Gallery"}
  className="
    w-full
    h-full
    object-cover
    transition-all
    duration-700
    group-hover:scale-110
  "
  referrerPolicy="no-referrer"
  crossOrigin="anonymous"
  onError={(e) => {

    console.log(
      "GALLERY IMAGE FAILED:",
      getImageUrl(item)
    );

    e.currentTarget.src =
      "https://placehold.co/600x400/111111/FFFFFF?text=VS+Fabtech";
  }}
/>
                    ) : (
                      <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-xs text-white/70">Image unavailable</div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <div className="p-4 text-left">
                    <div className="text-sm font-semibold text-white">{item.title}</div>
                    {item.description && <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>}
                    <Badge className="mt-3 text-xs bg-[#C9A84C]/20 text-[#C9A84C] border-[#C9A84C]/30">{item.category}</Badge>
                  </div>
               </div>
              ))}
            </div>
          ) : (
            <div className="rounded-sm border border-border bg-card p-10 text-center text-muted-foreground">
              <p className="text-lg font-semibold text-white mb-2">Gallery content is not available yet.</p>
              <p>Please retry or refresh the page to attempt loading projects again.</p>
              <div className="mt-6 flex justify-center">
                <Button variant="secondary" onClick={() => setRetryCount((current) => current + 1)}>
                  Retry gallery
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-none w-[95vw] h-[90vh] p-0 overflow-hidden sm:w-[90vw] sm:h-[92vh] sm:rounded-[28px]">
          <div className="relative h-full bg-black text-white">
            <div className="pointer-events-none absolute inset-0 bg-black/80" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 z-10">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">Gallery preview</p>
                  <p className="text-base font-semibold">{filteredGallery[activeGalleryIndex]?.title}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{activeGalleryIndex + 1} / {filteredGallery.length}</span>
                </div>
              </div>
              <div className="relative flex-1 overflow-hidden">
                <Carousel
                  setApi={setGalleryCarouselApi}
                  opts={{ align: "center", dragFree: true, containScroll: "keepSnaps", loop: true }}
                  className="relative h-full"
                >
                  <CarouselContent className="h-full">
                    
                    {filteredGallery.map((item, i) => (
                      <CarouselItem key={item.id} className="h-full">
                        <div className="relative flex h-full items-center justify-center bg-black">
                          {getImageUrl(item) ? (
                            <img
                              src={getImageUrl(item)}
                              alt={item.title}
                              className="h-full max-h-full w-full max-w-full object-contain"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-sm text-white/70">Image unavailable</div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-4 py-3 text-left text-sm text-white">
                            <div className="font-semibold">{item.title}</div>
                            {item.description && <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>}
                          </div>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="!absolute left-4 top-1/2 z-30 -translate-y-1/2" />
                  <CarouselNext className="!absolute right-4 top-1/2 z-30 -translate-y-1/2" />
                </Carousel>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* About */}
      <section id="about" className="py-20 bg-background" data-testid="section-about">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-14 items-center">
          <div className="reveal">
            <span className="text-xs font-semibold tracking-widest uppercase gold">About Us</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
              Salem's Trusted Automation Experts
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              VS Fabtech is Salem's premier destination for precision-engineered automation and fabrication. From motorized gates to architectural facades, we transform how buildings are experienced.
            </p>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Every project we take on is approached with the mindset of a craftsman and the precision of an engineer. Our team brings years of on-site expertise to deliver results that last a lifetime.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { label: "100% Satisfaction", desc: "Every project delivered to spec" },
                { label: "On-Site Team", desc: "Our own trained engineers, not contractors" },
                { label: "Quality Materials", desc: "Premium SS, MS, and ACP sourced from certified vendors" },
                { label: "After-Sales Support", desc: "AMC and warranty service for all our work" },
              ].map((item, i) => (
                <div key={i} className="p-4 bg-card border border-border rounded-sm" data-testid={`about-feature-${i}`}>
                  <div className="text-sm font-semibold text-white mb-1">{item.label}</div>
                  <div className="text-xs text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      {settings?.pricingVisible !== false && (
        <section id="pricing" className="py-20 bg-background" data-testid="section-pricing">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-14 reveal">
              <span className="text-xs font-semibold tracking-widest uppercase gold">Pricing</span>
              <h2 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-white">Transparent Pricing</h2>
              <p className="mt-3 text-muted-foreground max-w-xl mx-auto">No hidden charges. Starting prices vary by project complexity, size, and material selection.</p>
            </div>
            <div className="grid
                            grid-cols-2
                            md:grid-cols-3
                            lg:grid-cols-5
                            gap-4">
              {visiblePricing.length > 0 ? (
                visiblePricing.map((plan, i) => (
                  <div
                        key={plan.id}
                        className={`
                          reveal
                          reveal-delay-${(i % 4) + 1}
                          relative
                          bg-card
                          border
                          rounded-2xl
                          p-4
                          transition-all
                          duration-300
                          hover:-translate-y-1
                          hover:shadow-xl
                          ${
                            plan.featured
                              ? "border-[#C9A84C]"
                              : "border-border"
                          }
                        `}
                        data-testid={`card-pricing-${plan.id}`}
                      >

                        {plan.badge && (

                          <div className="
                            absolute
                            -top-2
                            left-1/2
                            -translate-x-1/2
                            gold-bg
                            text-black
                            text-[10px]
                            font-bold
                            px-2
                            py-1
                            rounded-full
                          ">
                            {plan.badge}
                          </div>

                        )}

                        <h3 className="text-sm font-bold text-white mb-2">
                          {plan.name}
                        </h3>

                        {plan.priceBasic && (

                          <div className="mb-3">

                            <div className="text-xl font-black gold leading-none">
                              {plan.priceBasic}
                            </div>

                            {plan.priceUnit && (

                              <div className="text-[11px] text-muted-foreground mt-1">
                                {plan.priceUnit}
                              </div>

                            )}

                          </div>

                        )}

                        {plan.description && (

                          <p className="text-[11px] text-muted-foreground mb-3 line-clamp-2">
                            {plan.description}
                          </p>

                        )}

                        {plan.features && (

                          <ul className="space-y-1">

                            {String(plan.features)
                              .split(",")
                              .slice(0, 4)
                              .map((f: string, fi: number) => (

                                <li
                                  key={fi}
                                  className="flex items-start gap-1 text-[11px] text-muted-foreground"
                                >

                                  <Check
                                    size={10}
                                    className="gold mt-[2px] flex-shrink-0"
                                  />

                                  <span className="line-clamp-1">
                                    {f.trim()}
                                  </span>

                                </li>

                              ))}

                          </ul>

                        )}

                        <button
                          onClick={() => scrollTo("#contact")}
                          className="
                            mt-4
                            w-full
                            py-2
                            text-xs
                            font-bold
                            rounded-xl
                            bg-[#C9A84C]
                            text-black
                            hover:opacity-90
                            transition
                          "
                        >
                          Get Quote
                        </button>

                      </div>
                                      ))
              ) : (
                <div className="col-span-full rounded-sm border border-border bg-card p-10 text-center text-muted-foreground">
                  <p className="text-lg font-semibold text-white mb-2">Pricing details are unavailable.</p>
                  <p>Please retry or check back soon while we reconnect to the server.</p>
                  <div className="mt-6 flex justify-center">
                    <Button variant="secondary" onClick={() => setRetryCount((current) => current + 1)}>
                      Retry pricing
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {settings?.faqVisible !== false && (
        <section id="faq" className="py-20 bg-[#050505]" data-testid="section-faq">
          <div className="max-w-3xl mx-auto px-6">
            <div className="text-center mb-12 reveal">
              <span className="text-xs font-semibold tracking-widest uppercase gold">FAQ</span>
              <h2 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-white">Frequently Asked Questions</h2>
            </div>
            <Accordion type="single" collapsible className="space-y-2 reveal">
              {visibleFaqs.length > 0 ? (
                visibleFaqs.map((faq) => {
                  return (
                    <AccordionItem key={faq.id} value={String(faq.id)} className="border border-border rounded-sm px-4" data-testid={`faq-${faq.id}`}>
                      <AccordionTrigger className="text-sm font-semibold text-white hover:no-underline py-4 text-left">{faq.question}</AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">{faq.answer}</AccordionContent>
                    </AccordionItem>
                  )
                })
              ) : (
                <div className="rounded-sm border border-border bg-card p-10 text-center text-muted-foreground">
                  <p className="text-lg font-semibold text-white mb-2">FAQ content is unavailable.</p>
                  <p>Retry now to reconnect to Firebase and load our latest answers.</p>
                  <div className="mt-6 flex justify-center">
                    <Button variant="secondary" onClick={() => setRetryCount((current) => current + 1)}>
                      Retry FAQ
                    </Button>
                  </div>
                </div>
              )}
            </Accordion>
          </div>
        </section>
      )}

      {/* Contact / Enquiry */}
      <section id="contact" className="py-20 bg-background" data-testid="section-contact">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-14">
          <div className="reveal">
            <span className="text-xs font-semibold tracking-widest uppercase gold">Get In Touch</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-serif font-bold text-white">Request a Free Quote</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">Tell us about your project. We'll visit your site, understand your requirements, and give you the best solution at a fair price.</p>
            <div className="mt-8 space-y-4">
              <a href={`tel:${phone}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-white transition-colors group" data-testid="link-phone">
                <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center group-hover:border-[#C9A84C]/50 transition-colors">
                  <Phone size={15} className="gold" />
                </div>
                {phone}
              </a>
              <a href={`mailto:${email}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-white transition-colors group" data-testid="link-email">
                <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center group-hover:border-[#C9A84C]/50 transition-colors">
                  <Mail size={15} className="gold" />
                </div>
                {email}
              </a>
              <div className="flex items-center gap-3 text-sm text-muted-foreground" data-testid="text-address">
                <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center">
                  <MapPin size={15} className="gold" />
                </div>
                {address}
              </div>
            </div>
          </div>
          <div className="reveal reveal-delay-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 bg-card border border-border rounded-sm p-6" data-testid="form-enquiry">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">Full Name *</FormLabel>
                    <FormControl><Input placeholder="Your name" {...field} data-testid="input-name" className="bg-background border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">Phone Number *</FormLabel>
                    <FormControl><Input placeholder="+91 00000 00000" {...field} data-testid="input-phone" className="bg-background border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">Email (optional)</FormLabel>
                    <FormControl><Input placeholder="your@email.com" {...field} data-testid="input-email" className="bg-background border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="service" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">Service Required</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background border-border" data-testid="select-service">
                          <SelectValue placeholder="Select a service" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(Array.isArray(services) ? services : []).filter((s) => s.visible !== false).map((s) => (
                          <SelectItem key={s.id} value={s.name} data-testid={`option-service-${s.id}`}>{s.name}</SelectItem>
                        ))}
                        <SelectItem value="Other">Other / Not Listed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="message" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">Message *</FormLabel>
                    <FormControl><Textarea placeholder="Describe your project requirements..." rows={4} {...field} data-testid="input-message" className="bg-background border-border resize-none" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" disabled={isSubmitting} className="w-full gold-bg text-black font-semibold hover:opacity-90 rounded-sm" data-testid="button-submit-enquiry">
                  Send Enquiry
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </section>

    </div>
  );
}
