import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-16">
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-gray-500">Last updated: December 2024</p>

          <div className="mt-10 prose prose-gray max-w-none">
            <h2>1. Introduction</h2>
            <p>
              AI Studio Pro (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy.
              This Privacy Policy explains how we collect, use, disclose, and safeguard your
              information when you use our Service.
            </p>

            <h2>2. Information We Collect</h2>
            <h3>2.1 Personal Information</h3>
            <p>We may collect the following personal information:</p>
            <ul>
              <li>Name and email address</li>
              <li>Payment information (processed by Stripe)</li>
              <li>Usage data and preferences</li>
              <li>Content you create using our Service</li>
              <li>Communication history with our support team</li>
            </ul>

            <h3>2.2 Automatically Collected Information</h3>
            <ul>
              <li>IP address and device information</li>
              <li>Browser type and version</li>
              <li>Pages visited and time spent</li>
              <li>Referring website addresses</li>
            </ul>

            <h2>3. How We Use Your Information</h2>
            <p>We use collected information for:</p>
            <ul>
              <li>Providing and improving our Service</li>
              <li>Processing payments and managing subscriptions</li>
              <li>Sending transactional and marketing communications</li>
              <li>Analyzing usage patterns to enhance user experience</li>
              <li>Detecting and preventing fraud or abuse</li>
              <li>Complying with legal obligations</li>
            </ul>

            <h2>4. Information Sharing</h2>
            <p>We may share your information with:</p>
            <ul>
              <li>Service providers (payment processors, analytics, email)</li>
              <li>Legal authorities when required by law</li>
              <li>Business successors in case of merger or acquisition</li>
            </ul>
            <p>We do not sell your personal information to third parties.</p>

            <h2>5. Data Security</h2>
            <p>
              We implement industry-standard security measures including:
            </p>
            <ul>
              <li>Encryption of data in transit (TLS 1.3) and at rest (AES-256)</li>
              <li>Regular security audits and penetration testing</li>
              <li>Access controls and authentication requirements</li>
              <li>Secure data centers with SOC 2 compliance</li>
            </ul>

            <h2>6. Data Retention</h2>
            <p>
              We retain your personal information for as long as your account is active or as
              needed to provide services. You may request deletion of your data at any time.
              Some data may be retained for legal or legitimate business purposes.
            </p>

            <h2>7. Your Rights</h2>
            <h3>7.1 GDPR Rights (EU/EEA Users)</h3>
            <p>Under GDPR, you have the right to:</p>
            <ul>
              <li>Access your personal data</li>
              <li>Rectify inaccurate data</li>
              <li>Request erasure of your data</li>
              <li>Restrict processing</li>
              <li>Data portability</li>
              <li>Object to processing</li>
              <li>Withdraw consent</li>
            </ul>

            <h3>7.2 CCPA Rights (California Residents)</h3>
            <p>Under CCPA, you have the right to:</p>
            <ul>
              <li>Know what personal information is collected</li>
              <li>Know if personal information is sold or disclosed</li>
              <li>Say no to the sale of personal information</li>
              <li>Access your personal information</li>
              <li>Request deletion of your personal information</li>
              <li>Equal service and price (no discrimination)</li>
            </ul>

            <h2>8. Cookies and Tracking</h2>
            <p>
              We use cookies and similar technologies for:
            </p>
            <ul>
              <li>Essential functionality (authentication, preferences)</li>
              <li>Analytics and performance monitoring</li>
              <li>Marketing and personalization</li>
            </ul>
            <p>
              You can control cookies through your browser settings. Disabling certain cookies
              may affect Service functionality.
            </p>

            <h2>9. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul>
              <li>Stripe for payment processing</li>
              <li>SendGrid for email communications</li>
              <li>PostHog for analytics</li>
              <li>Sentry for error tracking</li>
            </ul>
            <p>
              Each service has its own privacy policy governing the use of your information.
            </p>

            <h2>10. International Data Transfers</h2>
            <p>
              Your information may be transferred to and processed in countries other than
              your own. We ensure appropriate safeguards are in place, including Standard
              Contractual Clauses for EU data transfers.
            </p>

            <h2>11. Children&apos;s Privacy</h2>
            <p>
              Our Service is not intended for users under 16 years of age. We do not knowingly
              collect information from children. If you believe we have collected data from a
              child, please contact us immediately.
            </p>

            <h2>12. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy periodically. We will notify you of material
              changes via email or in-app notification. Continued use after changes
              constitutes acceptance.
            </p>

            <h2>13. Contact Us</h2>
            <p>
              For privacy-related inquiries:
            </p>
            <p>
              Email: privacy@aistudio.pro<br />
              Data Protection Officer: dpo@aistudio.pro<br />
              Address: 123 AI Street, San Francisco, CA 94105
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
