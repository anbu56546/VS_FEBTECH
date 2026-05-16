import { useState, useEffect } from "react";


export default function Navbar({
  settings,
}: any) {

  const [mobileOpen, setMobileOpen] =
    useState(false);
  const logoUrl =
  settings?.companyLogoUrl || "";
  console.log("LOGO =", logoUrl);

  useEffect(() => {

    if (mobileOpen) {

      document.body.style.overflow =
        "hidden";

    } else {

      document.body.style.overflow =
        "auto";
    }
  
    return () => {
      document.body.style.overflow =
        "auto";
    };

  }, [mobileOpen]);

  const menuItems = [

    {
      label: "Home",
      id: "#hero",
    },

    {
      label: "Services",
      id: "#services",
    },

    {
      label: "Gallery",
      id: "#gallery",
    },

    {
      label: "About",
      id: "#about",
    },

    {
      label: "Pricing",
      id: "#pricing",
    },

    {
      label: "FAQ",
      id: "#faq",
    },

    {
      label: "Contact",
      id: "#contact",
    },
  ];

  function scrollToSection(id: string) {

    const el =
      document.querySelector(id);

    if (el) {

      el.scrollIntoView({
        behavior: "smooth",
      });
    }

    setMobileOpen(false);
  }

  return (
    <>
      {/* NAVBAR */}

      <nav className="fixed top-0 left-0 right-0 h-24 bg-black/90 backdrop-blur-md border-b border-white/10 z-[9999]">

        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">

          {/* LOGO */}

          <div className="flex items-center gap-4">

            {logoUrl ? (

              <div
                className="
                h-14
                w-14
                min-w-[56px]
                bg-white
                rounded-xl
                overflow-hidden
                flex
                items-center
                justify-center
                p-2
                shadow-lg
                "
              >

                <img
                  src={logoUrl.trim()}
                  alt="Company Logo"
                  className="
                  w-full
                  h-full
                  object-contain
                  "
                 onError={(e) => {

                  console.log("FAILED URL =", logoUrl);

                  e.currentTarget.src =
                    "https://placehold.co/100x100/C9A84C/000000?text=VS";
                }}
                />

              </div>

            ) : (

              <div className="
                h-14
                w-14
                bg-[#C9A84C]
                rounded-xl
                flex
                items-center
                justify-center
                text-black
                font-bold
                text-xl
              ">
                VS
              </div>

            )}

            <div className="flex flex-col">

              <span className="text-white font-bold text-2xl leading-none">

                {settings?.companyName ||
                  "VS Fabtech"}

              </span>

              <span className="text-xs text-[#C9A84C] tracking-[0.25em] uppercase mt-1">

                Premium Fabrication

              </span>

            </div>

          </div>

          {/* DESKTOP MENU */}

          <div className="hidden md:flex items-center gap-8">

            {menuItems.map((item) => (

              <button
                key={item.id}
                onClick={() =>
                  scrollToSection(item.id)
                }
                className="text-white hover:text-[#C9A84C] transition-colors"
              >
                {item.label}
              </button>

            ))}

          </div>

          {/* MOBILE BUTTON */}

          <button
            onClick={() =>
              setMobileOpen(!mobileOpen)
            }
            className="md:hidden text-white text-4xl leading-none"
          >

            {mobileOpen
              ? "✕"
              : "☰"}

          </button>

        </div>
      </nav>

      {/* MOBILE MENU */}

      <div
        className={`fixed inset-0 bg-black z-[9998] transition-all duration-300 md:hidden ${
          mobileOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible"
        }`}
        style={{
          top: "96px",
        }}
      >

        <div className="flex flex-col items-center gap-8 text-2xl text-white overflow-y-auto h-full py-10 px-6">

          {menuItems.map((item) => (

            <button
              key={item.id}
              onClick={() =>
                scrollToSection(item.id)
              }
              className="hover:text-[#C9A84C] transition-colors"
            >
              {item.label}
            </button>

          ))}

        </div>

      </div>
    </>
  );
}