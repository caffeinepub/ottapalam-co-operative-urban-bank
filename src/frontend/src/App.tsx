import { Toaster } from "@/components/ui/sonner";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Coins,
  CreditCard,
  Download,
  Facebook,
  Globe,
  Home,
  Instagram,
  Landmark,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Menu,
  Monitor,
  Phone,
  PiggyBank,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Twitter,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Announcement, LoanType, NewsEvent } from "./backend.d.ts";
import { useActor } from "./hooks/useActor";

// ─── Types ────────────────────────────────────────────────────────────────────

interface StatItem {
  label: string;
  value: string;
  icon: React.ReactNode;
}

// ─── Static Fallback Data ────────────────────────────────────────────────────

const STATIC_ANNOUNCEMENTS = [
  "🏦 New Branch opening at Shoranur — Visit us from July 2025",
  "📢 Interest rates revised on Fixed Deposits — Effective 1st April 2025",
  "🎉 Ottapalam Co-operative Urban Bank celebrates 52 years of community banking",
  "📱 Internet Banking now available 24/7 — Register today",
];

const STATIC_NEWS: Array<{
  title: string;
  date: string;
  summary: string;
  category: string;
  image: string;
}> = [
  {
    title: "Bank Achieves Record Deposits in FY 2024-25",
    date: "March 1, 2025",
    summary:
      "Ottapalam Co-operative Urban Bank crossed a historic milestone with total deposits exceeding ₹500 crore, reflecting the community's unwavering trust.",
    category: "Achievement",
    image: "/assets/generated/news-1.dim_600x400.jpg",
  },
  {
    title: "Gold Loan Scheme Expanded with Lower Interest Rates",
    date: "February 15, 2025",
    summary:
      "The bank has revised its gold loan scheme offering rates as low as 9.5% per annum to support customers during financial needs.",
    category: "Products",
    image: "/assets/generated/news-2.dim_600x400.jpg",
  },
  {
    title: "Mobile Banking App Launched for Android & iOS",
    date: "January 20, 2025",
    summary:
      "Our new mobile banking application is now live on both platforms, enabling customers to manage accounts, pay bills, and transfer funds seamlessly.",
    category: "Digital",
    image: "/assets/generated/news-3.dim_600x400.jpg",
  },
];

const STATIC_LOAN_TYPES = [
  {
    name: "Home Loan",
    minAmount: 500000n,
    maxAmount: 10000000n,
    interestRate: 9.5,
    maxTenureMonths: 240n,
  },
  {
    name: "Gold Loan",
    minAmount: 10000n,
    maxAmount: 2000000n,
    interestRate: 9.5,
    maxTenureMonths: 24n,
  },
  {
    name: "Personal Loan",
    minAmount: 50000n,
    maxAmount: 1000000n,
    interestRate: 12.0,
    maxTenureMonths: 60n,
  },
  {
    name: "Business Loan",
    minAmount: 100000n,
    maxAmount: 5000000n,
    interestRate: 11.0,
    maxTenureMonths: 84n,
  },
  {
    name: "Mortgage Loan",
    minAmount: 500000n,
    maxAmount: 15000000n,
    interestRate: 10.0,
    maxTenureMonths: 180n,
  },
  {
    name: "SHG Loan",
    minAmount: 10000n,
    maxAmount: 500000n,
    interestRate: 8.5,
    maxTenureMonths: 36n,
  },
];

const SERVICES = [
  {
    icon: <CreditCard size={32} />,
    title: "Loans",
    desc: "Personal, home, vehicle and business loans at competitive rates with flexible repayment options.",
    id: "services.item.1",
  },
  {
    icon: <PiggyBank size={32} />,
    title: "Fixed Deposits",
    desc: "Secure your savings with attractive interest rates on short and long-term fixed deposits.",
    id: "services.item.2",
  },
  {
    icon: <Monitor size={32} />,
    title: "Internet Banking",
    desc: "24/7 online access to manage accounts, transfer funds, pay bills and more.",
    id: "services.item.3",
  },
  {
    icon: <Coins size={32} />,
    title: "Gold Loan",
    desc: "Instant gold loans against your ornaments with quick disbursement and minimal documentation.",
    id: "services.item.4",
  },
  {
    icon: <Home size={32} />,
    title: "Mortgage Loan",
    desc: "Loans against residential or commercial property at attractive interest rates.",
    id: "services.item.5",
  },
  {
    icon: <Users size={32} />,
    title: "SHG Loan",
    desc: "Empowering Self Help Groups with easy credit access to support livelihood and entrepreneurship.",
    id: "services.item.6",
  },
];

// ─── EMI Calculator ────────────────────────────────────────────────────────
function calculateEMI(
  principal: number,
  annualRate: number,
  tenureMonths: number,
): number {
  if (principal <= 0 || annualRate <= 0 || tenureMonths <= 0) return 0;
  const r = annualRate / 12 / 100;
  const n = tenureMonths;
  const emi = (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return Number.isFinite(emi) ? emi : 0;
}

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useAnnouncements() {
  const { actor, isFetching } = useActor();
  return useQuery<Announcement[]>({
    queryKey: ["announcements"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getActiveAnnouncements();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 60000,
  });
}

function useNewsEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<NewsEvent[]>({
    queryKey: ["newsEvents"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getNewsEvents();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 60000,
  });
}

function useLoanTypes() {
  const { actor, isFetching } = useActor();
  return useQuery<LoanType[]>({
    queryKey: ["loanTypes"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getLoanTypes();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 60000,
  });
}

function useStats() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[string, bigint]>>({
    queryKey: ["statistics"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getStatistics();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 60000,
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TopBar() {
  return (
    <div className="hidden md:block bg-maroon-dark text-white text-sm py-2">
      <div className="container-bank flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Phone size={14} className="text-gold" />
          <span>
            Customer Care: <strong>0466-2244556</strong>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <a
            href="/internet-banking"
            className="flex items-center gap-1 hover:text-gold transition-colors"
            aria-label="Internet Banking"
          >
            <Globe size={14} />
            <span>Internet Banking</span>
          </a>
          <a
            href="#contact"
            className="flex items-center gap-1 hover:text-gold transition-colors"
            aria-label="Locate Branch"
          >
            <MapPin size={14} />
            <span>Locate Branch</span>
          </a>
          <a
            href="#contact"
            className="flex items-center gap-1 hover:text-gold transition-colors"
            aria-label="Grievance"
          >
            <AlertCircle size={14} />
            <span>Grievance</span>
          </a>
        </div>
      </div>
    </div>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "#home", ocid: "nav.home.link" },
    { label: "Personal Banking", href: "#services", ocid: "nav.personal.link" },
    { label: "Business Banking", href: "#services", ocid: "nav.business.link" },
    { label: "Loans", href: "#calculator", ocid: "nav.loans.link" },
    { label: "Services", href: "#services", ocid: "nav.services.link" },
    { label: "About Us", href: "#about", ocid: "nav.about.link" },
    { label: "Contact", href: "#contact", ocid: "nav.contact.link" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${
        scrolled ? "shadow-md" : "shadow-sm"
      }`}
    >
      <div className="container-bank">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3 flex-shrink-0">
            <img
              src="/assets/generated/bank-logo-transparent.dim_200x200.png"
              alt="Ottapalam Co-operative Urban Bank Logo"
              className="h-10 w-10 md:h-12 md:w-12 object-contain"
            />
            <div>
              <div className="font-heading font-bold text-maroon leading-tight text-sm md:text-base">
                Ottapalam Co-operative
              </div>
              <div className="font-heading font-bold text-maroon-dark leading-tight text-xs md:text-sm">
                Urban Bank
              </div>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                data-ocid={link.ocid}
                className="px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:text-maroon hover:bg-maroon-50 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Internet Banking Button */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="/internet-banking"
              data-ocid="nav.internet_banking.button"
              className="flex items-center gap-2 bg-maroon text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-maroon-dark transition-colors shadow-sm"
            >
              <Landmark size={16} />
              Internet Banking
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="xl:hidden p-2 rounded-lg text-maroon hover:bg-maroon-50 transition-colors"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="xl:hidden border-t border-gray-100 py-4 pb-6">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  data-ocid={link.ocid}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-gray-700 rounded-lg hover:text-maroon hover:bg-maroon-50 transition-colors flex items-center justify-between"
                >
                  {link.label}
                  <ChevronRight size={16} className="text-gray-400" />
                </a>
              ))}
              <div className="mt-3 px-4">
                <a
                  href="/internet-banking"
                  data-ocid="nav.internet_banking.button"
                  className="flex items-center justify-center gap-2 bg-maroon text-white px-5 py-3 rounded-lg font-semibold text-sm w-full hover:bg-maroon-dark transition-colors"
                >
                  <Landmark size={16} />
                  Internet Banking
                </a>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

function AnnouncementsStrip({ announcements }: { announcements: string[] }) {
  const items = announcements.length > 0 ? announcements : STATIC_ANNOUNCEMENTS;

  return (
    <div className="bg-gold-50 border-b border-gold/30 overflow-hidden">
      <div className="flex items-stretch">
        <div className="flex-shrink-0 bg-gold text-maroon-dark font-bold text-xs px-4 py-2 flex items-center gap-2 z-10">
          <AlertCircle size={14} />
          <span className="uppercase tracking-wider">Notices</span>
        </div>
        <div className="flex-1 overflow-hidden relative py-2">
          <div className="announcement-ticker inline-block text-sm text-maroon-dark px-6">
            {items.join("   •   ")}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-[560px] md:min-h-[600px] flex items-center"
    >
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/assets/generated/hero-banner.dim_1400x600.jpg"
          alt="Banking Background"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-dark/92 via-maroon/80 to-maroon/50" />
      </div>

      {/* Content */}
      <div className="container-bank relative z-10 py-16 md:py-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-gold/20 border border-gold/40 rounded-full px-4 py-1.5 mb-6">
            <ShieldCheck size={14} className="text-gold" />
            <span className="text-gold text-xs font-semibold tracking-wider uppercase">
              RBI Regulated · Since 1972
            </span>
          </div>

          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4 animate-fade-up">
            Smart Banking for a <span className="text-gold">Secure Future</span>
          </h1>

          <p
            className="text-white/80 text-lg md:text-xl mb-8 max-w-xl leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Trusted by thousands of customers in Ottapalam for over 52 years.
            Your financial well-being is our commitment.
          </p>

          <div
            className="flex flex-col sm:flex-row gap-4 animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            <a
              href="#contact"
              data-ocid="hero.open_account.primary_button"
              className="inline-flex items-center justify-center gap-2 bg-gold text-maroon-dark font-bold px-8 py-4 rounded-xl text-base hover:bg-gold-dark transition-all duration-200 shadow-gold hover:shadow-lg"
            >
              Open Account
              <ArrowRight size={18} />
            </a>
            <a
              href="#services"
              data-ocid="hero.explore_services.secondary_button"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/70 text-white font-semibold px-8 py-4 rounded-xl text-base hover:bg-white/10 hover:border-white transition-all duration-200"
            >
              Explore Services
              <ChevronRight size={18} />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
          aria-hidden="true"
          role="presentation"
        >
          <title>Decorative wave</title>
          <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" fill="white" />
        </svg>
      </div>
    </section>
  );
}

function QuickActions() {
  const actions = [
    {
      icon: <CreditCard size={28} />,
      label: "Apply for Loan",
      href: "#calculator",
    },
    { icon: <Building2 size={28} />, label: "Open Account", href: "#contact" },
    {
      icon: <Landmark size={28} />,
      label: "Internet Banking",
      href: "/internet-banking",
    },
    { icon: <MapPin size={28} />, label: "Find Branch", href: "#contact" },
  ];

  return (
    <section className="relative z-10 -mt-6 mb-8 px-4">
      <div className="container-bank">
        <div className="bg-white rounded-2xl shadow-card grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-100 overflow-hidden border border-gray-100">
          {actions.map((action) => (
            <a
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-3 p-6 hover:bg-maroon-50 transition-colors group"
            >
              <div className="text-maroon group-hover:text-maroon-dark transition-colors">
                {action.icon}
              </div>
              <span className="font-heading font-semibold text-sm text-gray-700 group-hover:text-maroon transition-colors text-center">
                {action.label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section id="services" className="section-padding bg-gray-50">
      <div className="container-bank">
        <div className="text-center mb-12">
          <p className="text-gold-dark font-semibold text-sm uppercase tracking-widest mb-2">
            What We Offer
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-maroon-dark mb-4">
            Our Services
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Comprehensive banking solutions tailored to meet your personal and
            business financial needs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              data-ocid={service.id}
              className="service-card group"
            >
              <div className="w-14 h-14 rounded-xl bg-maroon-50 flex items-center justify-center text-maroon group-hover:bg-maroon group-hover:text-white transition-all duration-300 mb-4">
                {service.icon}
              </div>
              <h3 className="font-heading font-bold text-gray-900 text-lg mb-2">
                {service.title}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {service.desc}
              </p>
              <div className="mt-4 flex items-center gap-1 text-maroon text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                Learn more <ArrowRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection({ statsData }: { statsData: Array<[string, bigint]> }) {
  const getStatValue = (key: string, defaultVal: string): string => {
    if (statsData.length === 0) return defaultVal;
    const found = statsData.find(([k]) =>
      k.toLowerCase().includes(key.toLowerCase()),
    );
    return found ? found[1].toString() : defaultVal;
  };

  const stats: StatItem[] = [
    {
      label: "Branches",
      value: getStatValue("branch", "5"),
      icon: <Building2 size={28} />,
    },
    {
      label: "ATMs",
      value: getStatValue("atm", "8"),
      icon: <CreditCard size={28} />,
    },
    {
      label: "Customers",
      value: getStatValue("customer", "50,000+"),
      icon: <Users size={28} />,
    },
    {
      label: "Employees",
      value: getStatValue("employee", "120+"),
      icon: <TrendingUp size={28} />,
    },
  ];

  return (
    <section id="about" className="section-padding bg-white">
      <div className="container-bank">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text */}
          <div>
            <p className="text-gold-dark font-semibold text-sm uppercase tracking-widest mb-2">
              About Us
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-maroon-dark mb-4 leading-tight">
              Ottapalam Co-operative <br />
              Urban Bank
            </h2>
            <p className="text-gold font-semibold mb-4">
              Serving the community since 1972
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              For over five decades, Ottapalam Co-operative Urban Bank has been
              the cornerstone of financial services in the Palakkad region.
              Founded on the principles of mutual trust, co-operation and
              community welfare, we have grown from a small cooperative society
              to a full-fledged urban bank.
            </p>
            <p className="text-gray-600 leading-relaxed mb-8">
              Our commitment to transparent banking practices, personalized
              service, and competitive financial products has earned us the
              trust of over 50,000 customers across the region. We continue to
              invest in digital infrastructure while maintaining the human touch
              that sets cooperative banking apart.
            </p>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 bg-maroon text-white font-semibold px-6 py-3 rounded-xl hover:bg-maroon-dark transition-colors"
            >
              Learn More
              <ArrowRight size={16} />
            </a>
          </div>

          {/* Right: Stats */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-maroon to-maroon-dark rounded-3xl -rotate-1" />
            <div className="relative bg-gradient-to-br from-maroon to-maroon-dark rounded-3xl p-8 md:p-10">
              <div className="grid grid-cols-2 gap-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition-colors"
                  >
                    <div className="text-gold mb-2 flex justify-center">
                      {stat.icon}
                    </div>
                    <div className="font-heading text-3xl font-extrabold text-gold mb-1">
                      {stat.value}
                    </div>
                    <div className="text-white/80 text-sm font-medium">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-2 bg-gold/20 rounded-full px-4 py-2 text-gold text-sm font-semibold">
                  <ShieldCheck size={16} />
                  RBI Regulated · DICGC Insured
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DigitalBankingSection() {
  return (
    <section id="digital" className="section-padding bg-maroon-dark">
      <div className="container-bank">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div>
            <p className="text-gold font-semibold text-sm uppercase tracking-widest mb-4">
              Digital Banking
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              Banking at Your <br />
              <span className="text-gold">Fingertips</span>
            </h2>
            <p className="text-white/75 leading-relaxed mb-8">
              Experience the convenience of mobile banking with our feature-rich
              app. Check balances, transfer funds, pay bills, apply for loans,
              and manage your finances — anytime, anywhere.
            </p>

            <div className="space-y-4 mb-10">
              {[
                "Instant fund transfers (NEFT/RTGS/IMPS)",
                "Account statements & passbook",
                "Loan EMI payments & tracking",
                "Fixed deposit management",
                "Secure OTP-based authentication",
              ].map((feat) => (
                <div
                  key={feat}
                  className="flex items-center gap-3 text-white/80"
                >
                  <CheckCircle2 size={18} className="text-gold flex-shrink-0" />
                  <span className="text-sm">{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/app-store"
                aria-label="Download on App Store"
                className="inline-flex items-center gap-3 bg-white/10 border border-white/20 text-white px-5 py-3 rounded-xl hover:bg-white/20 transition-colors"
              >
                <Download size={20} className="text-gold" />
                <div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wider">
                    Download on
                  </div>
                  <div className="font-heading font-bold text-sm">
                    App Store
                  </div>
                </div>
              </a>
              <a
                href="/play-store"
                aria-label="Get it on Google Play"
                className="inline-flex items-center gap-3 bg-white/10 border border-white/20 text-white px-5 py-3 rounded-xl hover:bg-white/20 transition-colors"
              >
                <Smartphone size={20} className="text-gold" />
                <div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wider">
                    Get it on
                  </div>
                  <div className="font-heading font-bold text-sm">
                    Google Play
                  </div>
                </div>
              </a>
            </div>
          </div>

          {/* Right: Phone image */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="absolute inset-0 bg-gold/20 rounded-full blur-3xl scale-75" />
              <img
                src="/assets/generated/mobile-banking-app.dim_400x700.png"
                alt="Mobile Banking App"
                className="relative z-10 max-h-[500px] object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function NewsSection({
  news,
}: {
  news: Array<{
    title: string;
    date: string;
    summary: string;
    category: string;
    image: string;
  }>;
}) {
  const items = news.length > 0 ? news : STATIC_NEWS;

  const categoryColors: Record<string, string> = {
    Achievement: "bg-emerald-100 text-emerald-700",
    Products: "bg-blue-100 text-blue-700",
    Digital: "bg-purple-100 text-purple-700",
    Events: "bg-amber-100 text-amber-700",
    default: "bg-maroon-100 text-maroon",
  };

  return (
    <section id="news" className="section-padding bg-gray-50">
      <div className="container-bank">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
          <div>
            <p className="text-gold-dark font-semibold text-sm uppercase tracking-widest mb-2">
              Stay Updated
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-maroon-dark">
              Latest News & Updates
            </h2>
          </div>
          <a
            href="/news"
            className="inline-flex items-center gap-2 text-maroon font-semibold text-sm border-2 border-maroon/30 px-5 py-2.5 rounded-lg hover:border-maroon hover:bg-maroon-50 transition-colors"
          >
            View All News <ArrowRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.slice(0, 3).map((item) => (
            <article key={item.title} className="news-card group">
              <div className="relative overflow-hidden h-48">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      categoryColors[item.category] || categoryColors.default
                    }`}
                  >
                    {item.category}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="text-gray-400 text-xs mb-2">{item.date}</div>
                <h3 className="font-heading font-bold text-gray-900 text-base leading-snug mb-2 group-hover:text-maroon transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 mb-4">
                  {item.summary}
                </p>
                <a
                  href="/news"
                  className="inline-flex items-center gap-1 text-maroon text-sm font-semibold hover:gap-2 transition-all"
                >
                  Read More <ArrowRight size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function LoanCalculator({ loanTypes }: { loanTypes: LoanType[] }) {
  const types = loanTypes.length > 0 ? loanTypes : STATIC_LOAN_TYPES;
  const [selectedTypeName, setSelectedTypeName] = useState(
    types[0]?.name ?? "",
  );
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(60);

  const selectedType =
    types.find((t) => t.name === selectedTypeName) ?? types[0];
  const emi = selectedType
    ? calculateEMI(amount, selectedType.interestRate, tenure)
    : 0;
  const totalPayable = emi * tenure;
  const totalInterest = totalPayable - amount;

  const maxAmt = selectedType ? Number(selectedType.maxAmount) : 10000000;
  const maxTenure = selectedType ? Number(selectedType.maxTenureMonths) : 240;

  return (
    <section id="calculator" className="section-padding bg-white">
      <div className="container-bank">
        <div className="text-center mb-12">
          <p className="text-gold-dark font-semibold text-sm uppercase tracking-widest mb-2">
            Plan Your Finances
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-maroon-dark mb-4">
            Loan EMI Calculator
          </h2>
          <p className="text-gray-600 max-w-lg mx-auto">
            Estimate your monthly installments and plan your loan repayment
            effectively.
          </p>
        </div>

        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-card border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Input Panel */}
            <div className="p-8 md:p-10 bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-100">
              <div className="flex items-center gap-2 mb-8">
                <Calculator size={22} className="text-maroon" />
                <h3 className="font-heading font-bold text-gray-900 text-lg">
                  Loan Details
                </h3>
              </div>

              {/* Loan Type */}
              <div className="mb-6">
                <label
                  htmlFor="calc-loan-type"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Loan Type
                </label>
                <select
                  id="calc-loan-type"
                  data-ocid="calculator.loan_type.select"
                  value={selectedTypeName}
                  onChange={(e) => {
                    setSelectedTypeName(e.target.value);
                    const t = types.find((x) => x.name === e.target.value);
                    if (t) {
                      setAmount(Math.min(amount, Number(t.maxAmount)));
                      setTenure(Math.min(tenure, Number(t.maxTenureMonths)));
                    }
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-maroon/30 focus:border-maroon"
                >
                  {types.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name} ({t.interestRate}% p.a.)
                    </option>
                  ))}
                </select>
              </div>

              {/* Loan Amount */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="calc-amount"
                    className="text-sm font-semibold text-gray-700"
                  >
                    Loan Amount
                  </label>
                  <span className="text-maroon font-bold text-sm">
                    {formatCurrency(amount)}
                  </span>
                </div>
                <input
                  id="calc-amount"
                  type="range"
                  data-ocid="calculator.amount.input"
                  min={selectedType ? Number(selectedType.minAmount) : 10000}
                  max={maxAmt}
                  step={10000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full accent-maroon cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>
                    {formatCurrency(
                      selectedType ? Number(selectedType.minAmount) : 10000,
                    )}
                  </span>
                  <span>{formatCurrency(maxAmt)}</span>
                </div>
              </div>

              {/* Tenure */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="calc-tenure"
                    className="text-sm font-semibold text-gray-700"
                  >
                    Tenure
                  </label>
                  <span className="text-maroon font-bold text-sm">
                    {tenure} months
                    {tenure >= 12 ? ` (${(tenure / 12).toFixed(1)} yrs)` : ""}
                  </span>
                </div>
                <input
                  id="calc-tenure"
                  type="range"
                  data-ocid="calculator.tenure.input"
                  min={6}
                  max={maxTenure}
                  step={6}
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="w-full accent-maroon cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>6 months</span>
                  <span>{maxTenure} months</span>
                </div>
              </div>

              {selectedType && (
                <div className="mt-6 p-4 bg-gold-50 rounded-xl border border-gold/30">
                  <div className="text-xs text-gray-500 mb-1">
                    Interest Rate
                  </div>
                  <div className="font-heading font-bold text-maroon text-xl">
                    {selectedType.interestRate}%{" "}
                    <span className="text-sm font-normal text-gray-500">
                      per annum
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Result Panel */}
            <div className="p-8 md:p-10 bg-gradient-to-br from-maroon to-maroon-dark flex flex-col justify-center">
              <div className="text-center mb-10">
                <p className="text-white/60 text-sm font-medium uppercase tracking-widest mb-3">
                  Monthly EMI
                </p>
                <div className="font-heading text-5xl md:text-6xl font-extrabold text-gold mb-2">
                  {emi > 0
                    ? `₹${Math.round(emi).toLocaleString("en-IN")}`
                    : "—"}
                </div>
                <p className="text-white/50 text-xs">Estimated amount</p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    label: "Principal Amount",
                    value: formatCurrency(amount),
                    color: "text-white",
                  },
                  {
                    label: "Total Interest",
                    value: emi > 0 ? formatCurrency(totalInterest) : "—",
                    color: "text-gold-light",
                  },
                  {
                    label: "Total Payable",
                    value: emi > 0 ? formatCurrency(totalPayable) : "—",
                    color: "text-gold",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex justify-between items-center py-3 border-b border-white/10 last:border-0"
                  >
                    <span className="text-white/70 text-sm">{row.label}</span>
                    <span
                      className={`font-heading font-bold text-base ${row.color}`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="#contact"
                className="mt-8 inline-flex items-center justify-center gap-2 bg-gold text-maroon-dark font-bold px-6 py-3.5 rounded-xl hover:bg-gold-dark transition-colors w-full"
              >
                Apply for This Loan <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const { actor } = useActor();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.submitInquiry(
        form.name,
        form.email,
        form.phone,
        form.subject,
        form.message,
      );
    },
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Your inquiry has been submitted successfully!");
    },
    onError: () => {
      toast.error(
        "Failed to submit inquiry. Please try again or call us directly.",
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMutation.mutate();
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <section id="contact" className="section-padding bg-gray-50">
      <div className="container-bank">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left: Info */}
          <div>
            <p className="text-gold-dark font-semibold text-sm uppercase tracking-widest mb-2">
              Get In Touch
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-maroon-dark mb-4">
              We're Here to Help
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Have questions about our products or need assistance? Reach out to
              us through any of the channels below.
            </p>

            <div className="space-y-6">
              {[
                {
                  icon: <Phone size={20} />,
                  title: "Phone",
                  details: ["0466-2244556", "0466-2244557"],
                },
                {
                  icon: <Mail size={20} />,
                  title: "Email",
                  details: [
                    "info@ottapalambank.com",
                    "support@ottapalambank.com",
                  ],
                },
                {
                  icon: <MapPin size={20} />,
                  title: "Head Office",
                  details: [
                    "Main Branch, Ottapalam",
                    "Palakkad District, Kerala - 679101",
                  ],
                },
              ].map((info) => (
                <div key={info.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-maroon-50 flex items-center justify-center text-maroon flex-shrink-0 mt-0.5">
                    {info.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm mb-0.5">
                      {info.title}
                    </div>
                    {info.details.map((d) => (
                      <div key={d} className="text-gray-500 text-sm">
                        {d}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Form */}
          <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-8">
            {submitted ? (
              <div
                data-ocid="contact.success_state"
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                  <CheckCircle2 size={32} className="text-emerald-600" />
                </div>
                <h3 className="font-heading font-bold text-gray-900 text-xl mb-2">
                  Inquiry Submitted!
                </h3>
                <p className="text-gray-500 text-sm max-w-xs">
                  Thank you for contacting us. Our team will get back to you
                  within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      phone: "",
                      subject: "",
                      message: "",
                    });
                  }}
                  className="mt-6 text-maroon font-semibold text-sm hover:underline"
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-semibold text-gray-700 mb-1.5"
                    >
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      data-ocid="contact.name.input"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Your full name"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-maroon/30 focus:border-maroon transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-semibold text-gray-700 mb-1.5"
                    >
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      data-ocid="contact.email.input"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="your@email.com"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-maroon/30 focus:border-maroon transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-semibold text-gray-700 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    data-ocid="contact.phone.input"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-maroon/30 focus:border-maroon transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-semibold text-gray-700 mb-1.5"
                  >
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="contact-subject"
                    name="subject"
                    data-ocid="contact.subject.input"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-maroon/30 focus:border-maroon transition-colors"
                  >
                    <option value="">Select a subject</option>
                    <option value="account">Account Opening</option>
                    <option value="loan">Loan Enquiry</option>
                    <option value="deposit">Deposit Products</option>
                    <option value="digital">Internet/Mobile Banking</option>
                    <option value="grievance">Grievance / Complaint</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold text-gray-700 mb-1.5"
                  >
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    data-ocid="contact.message.textarea"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="How can we help you?"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-maroon/30 focus:border-maroon transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  data-ocid="contact.submit.submit_button"
                  disabled={submitMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 bg-maroon text-white font-bold px-6 py-3.5 rounded-xl hover:bg-maroon-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Send Inquiry
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  const quickLinks = [
    { label: "Home", href: "#home" },
    { label: "Personal Banking", href: "#services" },
    { label: "Business Banking", href: "#services" },
    { label: "Loans", href: "#calculator" },
    { label: "About Us", href: "#about" },
    { label: "Contact", href: "#contact", ocid: "footer.contact.link" },
  ];

  const services = [
    "Savings Account",
    "Fixed Deposits",
    "Home Loans",
    "Gold Loans",
    "Internet Banking",
    "SHG Loans",
  ];

  const usefulLinks = [
    { label: "Rates & Charges", href: "/rates" },
    { label: "Privacy Policy", href: "/privacy", ocid: "footer.privacy.link" },
    { label: "Customer Support", href: "#contact" },
    { label: "Media Center", href: "/media" },
    { label: "Grievance Redressal", href: "#contact" },
    { label: "DICGC Disclosure", href: "/dicgc" },
  ];

  return (
    <footer className="bg-maroon-dark text-white/80">
      {/* Main Footer */}
      <div className="container-bank py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Bank Info */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <img
                src="/assets/generated/bank-logo-transparent.dim_200x200.png"
                alt="Bank Logo"
                className="h-10 w-10 object-contain brightness-200"
              />
              <div>
                <div className="font-heading font-bold text-white text-sm leading-tight">
                  Ottapalam Co-operative
                </div>
                <div className="font-heading font-bold text-gold text-sm leading-tight">
                  Urban Bank
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-5">
              Serving the community of Ottapalam with trust, transparency and
              commitment since 1972.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-gold flex-shrink-0 mt-0.5" />
                <span>Main Branch, Ottapalam, Palakkad, Kerala - 679101</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-gold flex-shrink-0" />
                <span>0466-2244556</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-gold flex-shrink-0" />
                <span>info@ottapalambank.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-white text-base mb-5 pb-2 border-b border-white/10">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    data-ocid={link.ocid}
                    className="flex items-center gap-2 text-sm hover:text-gold transition-colors group"
                  >
                    <ChevronRight
                      size={14}
                      className="text-gold/60 group-hover:text-gold transition-colors"
                    />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-heading font-bold text-white text-base mb-5 pb-2 border-b border-white/10">
              Our Services
            </h4>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s}>
                  <a
                    href="#services"
                    className="flex items-center gap-2 text-sm hover:text-gold transition-colors group"
                  >
                    <ChevronRight
                      size={14}
                      className="text-gold/60 group-hover:text-gold transition-colors"
                    />
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links + Social */}
          <div>
            <h4 className="font-heading font-bold text-white text-base mb-5 pb-2 border-b border-white/10">
              Useful Links
            </h4>
            <ul className="space-y-3 mb-8">
              {usefulLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    data-ocid={link.ocid}
                    className="flex items-center gap-2 text-sm hover:text-gold transition-colors group"
                  >
                    <ChevronRight
                      size={14}
                      className="text-gold/60 group-hover:text-gold transition-colors"
                    />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* Social Icons */}
            <div>
              <h4 className="font-heading font-bold text-white text-sm mb-3">
                Follow Us
              </h4>
              <div className="flex items-center gap-3">
                {[
                  { Icon: Facebook, label: "Facebook" },
                  { Icon: Twitter, label: "Twitter" },
                  { Icon: Instagram, label: "Instagram" },
                  { Icon: Linkedin, label: "LinkedIn" },
                ].map(({ Icon, label }) => (
                  <a
                    key={label}
                    href={`/social/${label.toLowerCase()}`}
                    aria-label={label}
                    className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center hover:bg-gold hover:border-gold hover:text-maroon-dark transition-all"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container-bank py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-white/50 text-center">
            © {year} Ottapalam Co-operative Urban Bank. All rights reserved. |
            Licensed by Reserve Bank of India
          </p>
          <p className="text-xs text-white/40 text-center">
            Built with ❤️ using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold/60 hover:text-gold transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const { data: announcements = [] } = useAnnouncements();
  const { data: newsEvents = [] } = useNewsEvents();
  const { data: loanTypes = [] } = useLoanTypes();
  const { data: statsData = [] } = useStats();

  // Convert backend announcements to strings
  const announcementTexts = announcements
    .filter((a) => a.isActive)
    .map((a) => `${a.title}: ${a.content}`);

  // Convert backend news to display format
  const newsItems = newsEvents.map((n) => ({
    title: n.title,
    date: new Date(Number(n.date) / 1_000_000).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    summary: n.summary,
    category: n.category,
    image: n.imageUrl || STATIC_NEWS[0].image,
  }));

  return (
    <div className="min-h-screen font-body">
      <Toaster position="top-right" richColors />
      <TopBar />
      <Navbar />
      <AnnouncementsStrip announcements={announcementTexts} />

      <main>
        <HeroSection />
        <QuickActions />
        <ServicesSection />
        <AboutSection statsData={statsData} />
        <DigitalBankingSection />
        <NewsSection news={newsItems} />
        <LoanCalculator loanTypes={loanTypes} />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
