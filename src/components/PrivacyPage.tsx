const EFFECTIVE_DATE = "1 March 2026";

interface PrivacyPageProps {
  setCurrentPage: (page: string) => void;
}

const SECTIONS = [
  {
    title: "1. Introduction",
    content: `Aman Singh / PlugInPoint ("we", "us", or "our") is committed to protecting your personal information. This Privacy Policy explains what data we collect, how we use it, and what rights you have. By using PlugInPoint, you agree to the practices described in this policy.\n\nThis policy applies to all users of the PlugInPoint platform, including EV drivers, station owners, and visitors.`,
  },
  {
    title: "2. Information We Collect",
    content: `We collect the following types of information:\n\n• Account Information: Email address and password when you create an account.\n• Profile Information: First name, last name, and phone number that you voluntarily provide.\n• Booking Data: Details of charging slots you book, including date, time, station, and duration.\n• Payment Data: Payment transactions are processed by Razorpay. We receive a transaction confirmation and Razorpay payment ID — we do not store your card number, CVV, UPI PIN, or bank account details.\n• Location Data: If you grant permission, we use your device location to show nearby charging stations. This data is used only in the moment and is not stored on our servers.\n• Usage Data: Pages visited, features used, and actions taken within the app, collected via standard server logs.`,
  },
  {
    title: "3. How We Use Your Information",
    content: `We use your information to:\n\n• Create and manage your PlugInPoint account\n• Process and confirm charging slot bookings\n• Send booking confirmation and receipt notifications\n• Process refunds when bookings are cancelled\n• Show you nearby EV charging stations based on your location\n• Provide customer support and respond to your queries\n• Improve the platform through usage analytics\n• Send important service updates and security notifications\n\nWe do not use your data for advertising or sell it to third parties.`,
  },
  {
    title: "4. Payment Data and Razorpay",
    content: `All payment processing is handled by Razorpay Payment Solutions Pvt. Ltd., a PCI DSS-compliant payment gateway regulated by the Reserve Bank of India.\n\nWhen you make a payment on PlugInPoint:\n• Your card, UPI, or bank details are entered directly into Razorpay's secure checkout\n• PlugInPoint never sees or stores your full payment credentials\n• Razorpay returns only a payment confirmation and transaction ID to us\n\nFor details on how Razorpay handles your data, please review Razorpay's Privacy Policy at razorpay.com.`,
  },
  {
    title: "5. Information Sharing",
    content: `We share your information only in the following circumstances:\n\n• With Station Owners: When you complete a booking, the station owner receives your name and booking reference to verify your slot. They do not receive your payment details or email address.\n• With Service Providers: We use Convex (database), Razorpay (payments), and standard cloud infrastructure. These providers are bound by confidentiality agreements.\n• Legal Requirements: If required by law, court order, or government authority in India, we may disclose your information.\n• Business Transfer: In the event of a merger or acquisition, your data may be transferred to the new entity, and you will be notified.\n\nWe do not sell, rent, or trade your personal data to any third party for commercial purposes.`,
  },
  {
    title: "6. Cookies and Local Storage",
    content: `PlugInPoint uses the following data stored in your browser:\n\n• Theme Preference: We store whether you prefer dark or light mode in your browser's local storage. This data never leaves your device.\n• Session Data: Authentication tokens are stored securely to keep you signed in. These expire automatically when you sign out.\n\nWe do not use tracking cookies, advertising cookies, or cross-site analytics tools.`,
  },
  {
    title: "7. Data Retention",
    content: `We retain your data for as long as your account is active. Specifically:\n\n• Account data is retained until you delete your account\n• Booking records are retained for 2 years for legal and financial compliance\n• Payment transaction records are retained for 7 years as required by Indian financial regulations\n\nWhen you delete your account, we remove your personal profile data within 30 days. Anonymised booking statistics may be retained for platform analytics.`,
  },
  {
    title: "8. Data Security",
    content: `We take data security seriously:\n\n• All data is transmitted over HTTPS (TLS encryption)\n• Passwords are hashed using industry-standard algorithms — we never store plain-text passwords\n• Payment processing is handled entirely by Razorpay's PCI DSS-certified infrastructure\n• Our database is hosted on Convex, which provides enterprise-grade security and encryption at rest\n• Access to our database is restricted to authorised team members only\n\nWhile we implement strong security measures, no system is 100% secure. We recommend using a strong, unique password for your account.`,
  },
  {
    title: "9. Your Rights",
    content: `As a user, you have the following rights over your data:\n\n• Access: Request a copy of the personal data we hold about you\n• Correction: Request correction of inaccurate or incomplete data\n• Deletion: Request deletion of your account and associated personal data\n• Portability: Request your booking data in a structured format\n• Objection: Object to certain uses of your data\n\nTo exercise any of these rights, email us at support@pluginpoint.in. We will respond within 30 days. You may also delete your account directly from your Profile page.`,
  },
  {
    title: "10. Children's Privacy",
    content: `PlugInPoint is not intended for use by individuals under the age of 18. We do not knowingly collect personal data from children. If you believe a minor has created an account, please contact us at support@pluginpoint.in and we will delete the account promptly.`,
  },
  {
    title: "11. Changes to This Policy",
    content: `We may update this Privacy Policy from time to time to reflect changes in our practices, technology, or legal requirements. When we make significant changes, we will notify you via email or a prominent notice within the app. Your continued use of PlugInPoint after the effective date of any changes constitutes your acceptance of the updated policy.\n\nWe encourage you to review this policy periodically.`,
  },
  {
    title: "12. Governing Law",
    content: `This Privacy Policy is governed by the laws of India. Any disputes arising from this policy shall be subject to the exclusive jurisdiction of the courts in Nagpur, Maharashtra, India.`,
  },
  {
    title: "13. Contact Us",
    content: `If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:\n\nAman Singh / PlugInPoint\nEmail: support@pluginpoint.in\nNagpur, Maharashtra, India\n\nWe aim to respond to all privacy-related enquiries within 5 business days.`,
  },
];

export function PrivacyPage({ setCurrentPage }: PrivacyPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      {/* Header */}
      <section className="relative hero-bg py-16">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 to-blue-900/90" />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium mb-4">
            🔒 Legal Document
          </div>
          <h1 className="text-4xl font-black text-white mb-3">Privacy Policy</h1>
          <p className="text-gray-300">
            Effective date: <strong className="text-white">{EFFECTIVE_DATE}</strong>
          </p>
          <p className="text-gray-400 text-sm mt-2">
            We are committed to protecting your personal data and your privacy.
          </p>
        </div>
      </section>

      {/* Body */}
      <section className="py-12">
        <div className="max-w-3xl mx-auto px-4">

          {/* Summary card */}
          <div className="mb-10 p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl">
            <h2 className="font-bold text-green-800 dark:text-green-300 mb-2">Quick Summary</h2>
            <ul className="space-y-1.5 text-sm text-green-700 dark:text-green-400">
              <li>✓ We never store your card or UPI details — all payments go through Razorpay</li>
              <li>✓ We do not sell your data to anyone, ever</li>
              <li>✓ Your location is used only to show nearby stations and is not stored</li>
              <li>✓ You can request deletion of your data at any time</li>
              <li>✓ Governed by the laws of India</li>
            </ul>
          </div>

          {/* Sections */}
          <div className="space-y-8">
            {SECTIONS.map((section) => (
              <div
                key={section.title}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                  {section.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed whitespace-pre-line">
                  {section.content}
                </p>
              </div>
            ))}
          </div>

          {/* Back links */}
          <div className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <button
              onClick={() => setCurrentPage("home")}
              className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              ← Back to Home
            </button>
            <button
              onClick={() => setCurrentPage("terms")}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              View Terms of Service →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
