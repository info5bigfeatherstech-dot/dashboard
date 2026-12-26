"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { submitContactMessage } from "@/services/contact.service";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const accentColor = "#FF6B00";
  const radius = theme?.radius ?? 8;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [captcha, setCaptcha] = useState({ a: 3, b: 4 });
  const [captchaInput, setCaptchaInput] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const regenerateCaptcha = () => {
    setCaptcha({
      a: Math.floor(Math.random() * 9) + 1,
      b: Math.floor(Math.random() * 9) + 1,
    });
    setCaptchaInput("");
  };

  useEffect(() => {
    regenerateCaptcha();
  }, []);

  const contactMutation = useMutation({
    mutationFn: submitContactMessage,
    onSuccess: (res) => {
      setSubmittedTicket(res?.ticketId || "TKT-RECEIVED");
      toast.success(res?.message || "Message sent successfully!");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      regenerateCaptcha();
    },
    onError: (err) => {
      toast.error(err?.message || "Failed to send message.");
    },
  });

  const isCaptchaValid = Number(captchaInput) === captcha.a + captcha.b;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isCaptchaValid) {
      toast.error("Please solve the quick math check correctly.");
      return;
    }
    contactMutation.mutate(form);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-2xl space-y-2">
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{ backgroundColor: `${primaryColor}12`, color: primaryColor }}
        >
          Customer Support
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
          Get in Touch with DigiVentureX
        </h1>
        <p className="text-sm sm:text-base text-gray-500">
          Questions about an order, bulk inquiries, or product details? Send us a
          message and our support team will respond within 24 hours.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[380px_1fr] items-start">
        {/* Support Info Card */}
        <div
          className="p-6 sm:p-7 text-white space-y-6 shadow-sm"
          style={{
            backgroundColor: primaryColor,
            borderRadius: `${Math.max(radius, 12) / 16}rem`,
          }}
        >
          <div>
            <h2 className="text-lg font-bold">Support Channels</h2>
            <p className="text-xs text-white/75 mt-1">
              Available Monday to Saturday, 9:30 AM – 7:00 PM IST.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Mail className="h-4 w-4 text-[#FF8A33]" />
              </div>
              <div>
                <p className="text-[0.6875rem] uppercase tracking-wider text-white/65">
                  Email
                </p>
                <p className="font-medium">support@digiventurex.in</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Phone className="h-4 w-4 text-[#FF8A33]" />
              </div>
              <div>
                <p className="text-[0.6875rem] uppercase tracking-wider text-white/65">
                  Phone
                </p>
                <p className="font-medium">+91 80 4000 1234</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <MapPin className="h-4 w-4 text-[#FF8A33]" />
              </div>
              <div>
                <p className="text-[0.6875rem] uppercase tracking-wider text-white/65">
                  Headquarters
                </p>
                <p className="font-medium">
                  42 MG Road, Indiranagar, Bengaluru 560038
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Clock className="h-4 w-4 text-[#FF8A33]" />
              </div>
              <div>
                <p className="text-[0.6875rem] uppercase tracking-wider text-white/65">
                  Response Time
                </p>
                <p className="font-medium">Under 24 Hours</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div
          className="border border-gray-200 bg-white p-6 sm:p-8 shadow-2xs"
          style={{ borderRadius: `${Math.max(radius, 12) / 16}rem` }}
        >
          {submittedTicket ? (
            <div className="py-12 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                Message Received!
              </h2>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Your inquiry has been logged under reference{" "}
                <strong className="text-gray-900">{submittedTicket}</strong>. We
                will get back to you shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedTicket(null)}
                className="px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                style={{
                  backgroundColor: primaryColor,
                  borderRadius: `${radius / 16}rem`,
                }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Full Name *</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Email Address *</Label>
                  <Input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="you@example.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Phone Number</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    Subject / Order ID *
                  </Label>
                  <Input
                    required
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    placeholder="Order inquiry / Product question"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Message *</Label>
                <Textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="How can we help you today?"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-gray-500" />
                    Quick Verification: What is {captcha.a} + {captcha.b}? *
                  </Label>
                  <Input
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Enter answer"
                    className="w-40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={contactMutation.isPending || !isCaptchaValid}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  style={{
                    backgroundColor: accentColor,
                    borderRadius: `${radius / 16}rem`,
                  }}
                >
                  <Send className="h-4 w-4" />
                  {contactMutation.isPending ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
