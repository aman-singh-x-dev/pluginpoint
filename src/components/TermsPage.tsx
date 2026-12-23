import { ArrowRightIcon, ShieldIcon } from "./Icons";

interface TermsPageProps {
  setCurrentPage: (page: string) => void;
}

const sections = [
  {
    title: "1. Acceptance of Terms",
    content: `By accessing or using PlugInPoint (the "Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use our Platform. These Terms apply to all users, including EV drivers, station owners, and administrators.

PlugInPoint is operated by Aman Singh / PlugInPoint ("we", "us", or "our"), based in Nagpur, Maharashtra, India.`,
  },
  {
    title: "2. Use of the Platform",
    content: `You must be at least 18 years old to use PlugInPoint. By creating an account, you confirm that you are at least 18 years old and that all information you provide is accurate and complete.

You agree not to:
• Use the Platform for any unlawful purpose or in violation of any applicable laws
• Create false or misleading bookings or station listings
• Interfere with or disrupt the Platform's infrastructure or security
• Attempt to gain unauthorized access to other users' accounts or data
• Use automated tools, bots, or scripts to interact with the Platform without prior written consent`,
  },
  {
    title: "3. User Accounts",
    content: `You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately at support@pluginpoint.in if you suspect any unauthorized use of your account.

We reserve the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or are found to be providing false information.`,
  },
  {
    title: "4. Bookings and Payments",
    content: `All bookings made through PlugInPoint are subject to availability at the selected station. Once a booking is confirmed and payment is processed, the slot is reserved exclusively for you.

Payments are processed securely through Razorpay, a licensed payment gateway regulated by the Reserve Bank of India (RBI). By making a payment, you agree to Razorpay's terms and conditions in addition to these Terms.

PlugInPoint is not responsible for any issues arising from third-party payment processing failures, bank delays, or network errors during transactions.`,
  },
  {
    title: "5. Cancellations and Refunds",
    content: `You may cancel a confirmed booking before the scheduled start time. Refunds for cancelled bookings are processed automatically through the original payment method via Razorpay.

Refund timelines depend on your bank or payment provider and typically take 3–7 business days to reflect in your account.

Bookings cancelled after the scheduled start time are not eligible for a refund. PlugInPoint reserves the right to modify this refund policy with reasonable advance notice to users.`,
  },
  {
    title: "6. Station Owners",
    content: `If you list a charging station on PlugInPoint, you represent and warrant that:
• You are the lawful owner or authorized operator of the listed station
• All information about your station (location, pricing, availability, plug types) is accurate and kept up to date
• Your station complies with all applicable local, state, and national laws and safety regulations
• You will honor all confirmed bookings made through the Platform

Station owners are responsible for ensuring the safety and functionality of their equipment. PlugInPoint is not liable for any accidents, injuries, or damages occurring at a station.`,
  },
  {
    title: "7. Platform Subscription (for Station Owners)",
    content: `Station owners on paid plans agree to pay the applicable subscription fee on a monthly basis. New station owners on the Basic plan receive their first 5 months free, after which the regular monthly fee applies.

PlugInPoint reserves the right to change subscription pricing with at least 30 days' notice. Continued use of the Platform after pricing changes constitutes acceptance of the new pricing.

Subscription fees are non-refundable except as required by applicable Indian consumer protection laws.`,
  },
  {
    title: "8. Intellectual Property",
    content: `All content, features, design, code, logos, and branding on PlugInPoint are owned by Aman Singh / PlugInPoint and are protected by applicable intellectual property laws.

You may not copy, reproduce, modify, distribute, or create derivative works from any part of the Platform without our prior written consent. The PlugInPoint name, logo, and brand identity are our exclusive property.`,
  },
  {
    title: "9. Limitation of Liability",
    content: `PlugInPoint provides this Platform on an "as is" and "as available" basis. To the maximum extent permitted under Indian law, we are not liable for:
• Any indirect, incidental, or consequential damages arising from your use of the Platform
• Loss of data, profits, or business opportunities
• Damages resulting from unauthorized access to or alteration of your data
• Any issues with third-party services, including payment gateways or map providers

Our total liability to you for any claim arising from your use of the Platform shall not exceed the amount you paid us in the 3 months prior to the claim.`,
  },
  {
    title: "10. Governing Law & Dispute Resolution",
    content: `These Terms shall be governed by and construed in accordance with the laws of India, without regard to conflict of law principles. Any disputes arising from these Terms or your use of the Platform shall be subject to the exclusive jurisdiction of the courts of Nagpur, Maharashtra, India.

Before initiating any legal proceedings, you agree to first attempt to resolve the dispute by contacting us at support@pluginpoint.in. We will make reasonable efforts to resolve disputes amicably within 30 days.`,
  },
  {
    title: "11. Changes to These Terms",
    content: `We may update these Terms from time to time. We will notify you of significant changes by posting a notice on the Platform or sending an email to your registered address. Continued use of the Platform after changes constitutes acceptance of the updated Terms.

The date of the latest revision will always be indicated at the bottom of this page.`,
  },
  {
    title: "12. Contact Us",
    content: `If you have questions about these Terms, please contact us:

Email: support@pluginpoint.in
Platform: pluginpoint.in
Address: Nagpur, Maharashtra, India`,
  },
];

export function TermsPage({ setCurrentPage }: TermsPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="bg-slate-950 border-b border-slate-800 py-14">
        <div className="max-w-3xl mx-auto px-4">
          <button
            onClick={() => setCurrentPage("home")}
            className="text-emerald-400 hover:underline text-sm font-medium mb-6 inline-flex items-center gap-1.5"
          >
            Back to Home
          </button>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold mb-4 ml-3">
            <ShieldIcon className="w-3.5 h-3.5" />
            Legal Document
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">Terms of Service</h1>
          <p className="text-sm text-slate-400">
            Last updated: January 2025 · Effective: January 2025
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-emerald-900 dark:text-emerald-300 mb-2">Summary (Key Points)</h3>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <li>- You must be 18+ to use PlugInPoint</li>
            <li>- Bookings are confirmed only after successful payment</li>
            <li>- Refunds are automatic for cancellations before start time</li>
            <li>- Station owners get 5 months free, then ₹200/month for Basic plan</li>
            <li>- Governed by laws of India — disputes in Nagpur courts</li>
            <li>- Contact us at support@pluginpoint.in for any issues</li>
          </ul>
        </div>

        <div className="space-y-6">
          {sections.map((section, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2.5">{section.title}</h2>
              <div className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-line">
                {section.content}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-6 text-sm">
          <button onClick={() => setCurrentPage("privacy")} className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
            Privacy Policy
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </button>
          <a href="mailto:support@pluginpoint.in" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
            Contact Support
          </a>
          <button onClick={() => setCurrentPage("home")} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
