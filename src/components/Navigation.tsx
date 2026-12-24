import { useState, useEffect } from "react";
import { navSections } from "@/config/wedding";

interface NavigationProps {
  hasFinishedIntro?: boolean;
}

export function Navigation({ hasFinishedIntro = true }: NavigationProps) {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight / 3;
      
      for (const section of [...navSections].reverse()) {
        const element = document.getElementById(section.id);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(section.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Strictly remove navigation toggle and menu from 1-vid
  const isVisible = Boolean(hasFinishedIntro && activeSection !== "home");

  if (!isVisible) return null;

  return (
    <nav
      className="fixed z-40 right-6 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-4 items-end transition-all duration-300"
    >
      {navSections.map((section) => (
        <button
          key={section.id}
          onClick={() => scrollToSection(section.id)}
          className="group flex items-center gap-3 transition-all"
          aria-label={`Scroll to ${section.label}`}
        >
          <span
            className={`text-sm tracking-widest font-medium uppercase transition-all duration-300
              ${activeSection === section.id ? "text-white opacity-100 translate-x-0" : "text-white/60 opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0"}
            `}
          >
            {section.label}
          </span>
          <div
            className={`w-2 h-2 rounded-full transition-all duration-300
              ${activeSection === section.id ? "bg-white scale-150 shadow-[0_0_10px_rgba(255,255,255,0.8)]" : "bg-white/40 group-hover:bg-white/80 group-hover:scale-125"}
            `}
          />
        </button>
      ))}
    </nav>
  );
}
