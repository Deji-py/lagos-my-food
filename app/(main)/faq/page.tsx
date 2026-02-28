"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Search,
  MessageCircle,
  ShoppingBag,
  Wallet,
  User,
  Wrench,
  MapPin,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import Script from "next/script";

interface FAQItem {
  category: string;
  questions: {
    id: string;
    question: string;
    answer: string;
  }[];
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "Getting Started": <ShoppingBag className="w-3.5 h-3.5" />,
  "Orders & Delivery": <MapPin className="w-3.5 h-3.5" />,
  "Wallet & Payments": <Wallet className="w-3.5 h-3.5" />,
  "Account & Settings": <User className="w-3.5 h-3.5" />,
  "Technical Support": <Wrench className="w-3.5 h-3.5" />,
};

const FALLBACK_FAQS: FAQItem[] = [
  {
    category: "Getting Started",
    questions: [
      {
        id: "gs-1",
        question: "How do I create an account on Lagos My Food?",
        answer:
          "Simply click the 'Sign Up' button on our homepage, enter your email and password, and follow the onboarding steps to verify your phone number and set up your wallet. You'll be able to start ordering once you've completed all steps.",
      },
      {
        id: "gs-2",
        question: "What payment methods do you accept?",
        answer:
          "We accept two payment methods: (1) Direct Payment — pay with your debit card or bank transfer via Paystack, and (2) Wallet Payment — fund your wallet and use wallet balance to make purchases. Both are secure and encrypted.",
      },
      {
        id: "gs-3",
        question: "Do I need to enable location access?",
        answer:
          "Yes, location access helps us show you available depots near you and deliver to your location. We request permission when you sign up, but you can change this in your device settings anytime.",
      },
    ],
  },
  {
    category: "Orders & Delivery",
    questions: [
      {
        id: "od-1",
        question: "How long does delivery take?",
        answer:
          "Delivery times vary based on your location and the depot handling your order. Typically, orders are delivered within 24–48 hours. You can track your order status in real-time from your account.",
      },
      {
        id: "od-2",
        question: "Can I modify or cancel my order?",
        answer:
          "Orders can be modified or cancelled within a specific timeframe before they are processed. Please check your order details page for the cancellation deadline. Contact our support team if you need assistance.",
      },
      {
        id: "od-3",
        question: "What if my order arrives damaged or missing items?",
        answer:
          "If you receive damaged or incomplete items, contact our support team immediately through the chat widget on this page or from your order details. We'll investigate and provide a replacement or refund.",
      },
    ],
  },
  {
    category: "Wallet & Payments",
    questions: [
      {
        id: "wp-1",
        question: "How do I fund my wallet?",
        answer:
          "Go to your account settings, navigate to 'Wallet,' and click 'Fund Wallet.' You can fund using your debit card or bank transfer via Paystack. Funds are usually credited within seconds.",
      },
      {
        id: "wp-2",
        question: "Is my payment information secure?",
        answer:
          "Yes, all payments are processed through Paystack, a PCI DSS compliant payment gateway. Your card details are encrypted and never stored on our servers.",
      },
      {
        id: "wp-3",
        question: "Can I get a refund to my wallet?",
        answer:
          "Depending on your order status, you may be eligible for a refund. Refunds are processed back to your wallet or original payment method. Contact support for refund requests.",
      },
      {
        id: "wp-4",
        question: "What is the minimum wallet balance required?",
        answer:
          "There's no minimum balance required to maintain your wallet. However, to make a purchase, your wallet balance must be at least equal to the order total if paying with wallet.",
      },
    ],
  },
  {
    category: "Account & Settings",
    questions: [
      {
        id: "as-1",
        question: "How do I update my profile information?",
        answer:
          "Visit your Account Settings and edit your profile details including name, email, phone number, and delivery addresses. Changes are saved immediately.",
      },
      {
        id: "as-2",
        question: "Can I save multiple delivery addresses?",
        answer:
          "Yes, you can save multiple delivery addresses. You can set one as your default address for faster checkout. Manage all addresses from your Account Settings.",
      },
      {
        id: "as-3",
        question: "How do I view my transaction history?",
        answer:
          "Go to 'Transactions' from the main menu to view all your wallet transactions and direct payment history. You can filter by date and transaction type.",
      },
    ],
  },
  {
    category: "Technical Support",
    questions: [
      {
        id: "ts-1",
        question: "What should I do if the app crashes?",
        answer:
          "Try refreshing the page or clearing your browser cache. If the problem persists, try using a different browser. For persistent issues, contact our support team.",
      },
      {
        id: "ts-2",
        question: "Why am I not receiving SMS OTPs?",
        answer:
          "Check that SMS delivery is not blocked by your network operator. Ensure your phone number is entered correctly. Wait a few moments and request a new OTP if needed.",
      },
      {
        id: "ts-3",
        question: "Is the app available on mobile?",
        answer:
          "Currently, Lagos My Food is optimized for mobile browsers. We're working on native iOS and Android apps. You can use our responsive web app on your mobile device.",
      },
    ],
  },
];

export default function FAQPage() {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const toggleExpanded = (id: string) => {
    const next = new Set(expandedItems);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpandedItems(next);
  };

  const filteredFaqs = FALLBACK_FAQS.map((cat) => ({
    ...cat,
    questions: cat.questions.filter(
      (q) =>
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase()),
    ),
  })).filter((cat) => {
    if (searchQuery) return cat.questions.length > 0;
    if (activeCategory) return cat.category === activeCategory;
    return true;
  });

  const totalQuestions = FALLBACK_FAQS.reduce(
    (s, c) => s + c.questions.length,
    0,
  );

  return (
    <div className="min-h-screen ">
      {/* ── Hero header ── */}
      <div className="relative overflow-hidden bg-[#0D1F0F]">
        {/* Blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-12 -left-12 w-56 h-56 rounded-full bg-[#BBFF99]/8 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-40 h-40 rounded-full bg-primary/10 blur-2xl" />
        </div>
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 12px)`,
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 py-10 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold text-[#BBFF99]/70 mb-2">
                Help Center
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                How can we{" "}
                <span className="text-[#BBFF99] italic">help you?</span>
              </h1>
              <p className="mt-2 text-sm text-white/50 max-w-sm">
                Browse answers to the most common questions about orders,
                payments, and your account.
              </p>
            </div>
            <div className="hidden sm:block text-right shrink-0">
              <p className="text-3xl font-bold text-white">{totalQuestions}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/40">
                Articles
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-7 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search questions…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveCategory(null);
              }}
              className="pl-10 h-11 bg-white/10 border-white/15 text-white placeholder:text-white/30 rounded-xl focus:bg-white/15 focus:border-white/30 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10">
        {/* Category pills */}
        {!searchQuery && (
          <div className="flex items-center gap-2 flex-wrap mb-8">
            <button
              onClick={() => setActiveCategory(null)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all
                ${
                  !activeCategory
                    ? "bg-neutral-900 text-white"
                    : "bg-white border border-neutral-200 text-neutral-500 hover:border-neutral-300"
                }`}
            >
              All
            </button>
            {FALLBACK_FAQS.map((cat) => (
              <button
                key={cat.category}
                onClick={() =>
                  setActiveCategory(
                    activeCategory === cat.category ? null : cat.category,
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all
                  ${
                    activeCategory === cat.category
                      ? "bg-neutral-900 text-white"
                      : "bg-white border border-neutral-200 text-neutral-500 hover:border-neutral-300"
                  }`}
              >
                {CATEGORY_ICONS[cat.category]}
                {cat.category}
              </button>
            ))}
          </div>
        )}

        {/* FAQ list */}
        {filteredFaqs.length > 0 ? (
          <div className="space-y-6">
            {filteredFaqs.map((cat) => (
              <div
                key={cat.category}
                className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden"
              >
                {/* Category header */}
                <div className="flex items-center gap-2.5 px-5 py-4 border-b border-neutral-50">
                  <div className="w-7 h-7 rounded-lg bg-[#BBFF99]/30 border border-[#BBFF99]/40 flex items-center justify-center text-emerald-700">
                    {CATEGORY_ICONS[cat.category]}
                  </div>
                  <h2 className="text-sm font-bold text-neutral-800">
                    {cat.category}
                  </h2>
                  <span className="ml-auto text-[10px] font-semibold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                    {cat.questions.length}
                  </span>
                </div>

                {/* Questions */}
                <div className="divide-y divide-neutral-50">
                  {cat.questions.map((item, i) => (
                    <div key={item.id}>
                      <button
                        onClick={() => toggleExpanded(item.id)}
                        className="w-full text-left flex items-start justify-between gap-4 px-5 py-4 hover:bg-neutral-50/60 transition-colors group"
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <span className="shrink-0 w-5 h-5 rounded-full bg-neutral-100 flex items-center justify-center text-[10px] font-bold text-neutral-400 mt-0.5">
                            {i + 1}
                          </span>
                          <p className="text-sm font-semibold text-neutral-800 leading-snug group-hover:text-neutral-900">
                            {item.question}
                          </p>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-neutral-400 shrink-0 mt-0.5 transition-transform duration-200
                            ${expandedItems.has(item.id) ? "rotate-180 text-neutral-600" : ""}`}
                        />
                      </button>

                      {expandedItems.has(item.id) && (
                        <div className="px-5 pb-5 pl-[3.25rem]">
                          <p className="text-sm text-neutral-500 leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white border border-neutral-100 flex items-center justify-center mb-4 shadow-sm">
              <Search className="w-5 h-5 text-neutral-300" />
            </div>
            <p className="text-sm font-semibold text-neutral-700 mb-1">
              No results for "{searchQuery}"
            </p>
            <p className="text-xs text-neutral-400">
              Try different keywords or browse the categories
            </p>
          </div>
        )}

        {/* CTA */}
        <div className="mt-10 bg-[#0D1F0F] rounded-2xl p-7 flex flex-col sm:flex-row items-center justify-between gap-5 overflow-hidden relative">
          {/* Blob */}
          <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-[#BBFF99]/10 blur-2xl pointer-events-none" />

          <div className="relative text-center sm:text-left">
            <p className="text-[10px] uppercase tracking-widest font-semibold text-[#BBFF99]/70 mb-1">
              Still need help?
            </p>
            <h3 className="text-lg font-bold text-white">
              Talk to our support team
            </h3>
            <p className="text-xs text-white/50 mt-1">
              Available 24/7 — usually responds in minutes
            </p>
          </div>

          <div className="relative flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-xl px-4 py-3 shrink-0">
            <MessageCircle className="w-4 h-4 text-[#BBFF99]" />
            <p className="text-xs font-semibold text-white">
              Use the chat widget →
            </p>
          </div>
        </div>
      </div>

      {/* <TawkChat /> */}
    </div>
  );
}

function TawkChat() {
  const tawkPropertyId = "699f088aedd3e21c341592b5";
  const tawkWidgetId = "1jiajioea";
  return (
    <Script
      dangerouslySetInnerHTML={{
        __html: `
          var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
          (function(){
            var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
            s1.async=true;
            s1.src='https://embed.tawk.to/${tawkPropertyId}/${tawkWidgetId}';
            s1.charset='UTF-8';
            s1.setAttribute('crossorigin','*');
            s0.parentNode.insertBefore(s1,s0);
          })();
        `,
      }}
    />
  );
}
