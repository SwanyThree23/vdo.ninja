import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-16">
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-4 text-gray-500">Last updated: December 2024</p>

          <div className="mt-10 prose prose-gray max-w-none">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing or using AI Studio Pro (&quot;Service&quot;), you agree to be bound by these
              Terms of Service. If you do not agree to these terms, please do not use our
              Service.
            </p>

            <h2>2. Description of Service</h2>
            <p>
              AI Studio Pro provides artificial intelligence-powered tools for video generation,
              code generation, prompt optimization, and content creation. The Service is
              provided on a subscription basis with various pricing tiers.
            </p>

            <h2>3. Account Registration</h2>
            <p>
              To use certain features of the Service, you must register for an account. You
              agree to provide accurate information and keep it updated. You are responsible
              for maintaining the security of your account credentials.
            </p>

            <h2>4. Billing and Payments</h2>
            <p>
              Subscription fees are billed in advance on a monthly or annual basis. All fees
              are non-refundable except as required by law or as explicitly stated in our
              refund policy. We reserve the right to change pricing with 30 days notice.
            </p>

            <h2>5. Usage Limits</h2>
            <p>
              Each pricing tier includes specific usage limits (credits, videos, projects).
              Exceeding these limits may require upgrading to a higher tier or purchasing
              additional credits. Unused credits do not roll over to the next billing period
              for subscription plans.
            </p>

            <h2>6. Acceptable Use</h2>
            <p>You agree not to use the Service to:</p>
            <ul>
              <li>Generate illegal, harmful, or offensive content</li>
              <li>Violate intellectual property rights</li>
              <li>Engage in fraudulent or deceptive activities</li>
              <li>Attempt to circumvent usage limits or security measures</li>
              <li>Resell or redistribute the Service without authorization</li>
            </ul>

            <h2>7. Intellectual Property</h2>
            <p>
              Content you create using the Service belongs to you, subject to our license to
              use it for providing and improving the Service. You grant us a non-exclusive
              license to use your content for these purposes.
            </p>

            <h2>8. Content Guidelines</h2>
            <p>
              You are solely responsible for the content you create. We reserve the right to
              remove content that violates these terms or applicable laws. We may use
              automated systems to monitor content for compliance.
            </p>

            <h2>9. Privacy</h2>
            <p>
              Your use of the Service is also governed by our Privacy Policy. By using the
              Service, you consent to the collection and use of information as described
              therein.
            </p>

            <h2>10. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, AI STUDIO PRO SHALL NOT BE LIABLE FOR
              ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING
              FROM YOUR USE OF THE SERVICE.
            </p>

            <h2>11. Disclaimer of Warranties</h2>
            <p>
              THE SERVICE IS PROVIDED &quot;AS IS&quot; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR
              IMPLIED. WE DO NOT GUARANTEE THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE,
              OR COMPLETELY SECURE.
            </p>

            <h2>12. Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless AI Studio Pro and its affiliates from
              any claims arising from your use of the Service or violation of these terms.
            </p>

            <h2>13. Termination</h2>
            <p>
              We may terminate or suspend your access to the Service at any time for violation
              of these terms. Upon termination, your right to use the Service will immediately
              cease.
            </p>

            <h2>14. Dispute Resolution</h2>
            <p>
              Any disputes arising from these terms shall be resolved through binding
              arbitration in accordance with the rules of the American Arbitration
              Association. Class action lawsuits are waived.
            </p>

            <h2>15. Changes to Terms</h2>
            <p>
              We may modify these terms at any time. Continued use of the Service after
              changes constitutes acceptance. We will notify users of material changes via
              email or in-app notification.
            </p>

            <h2>16. Contact Information</h2>
            <p>
              For questions about these terms, please contact us at:
            </p>
            <p>
              Email: legal@aistudio.pro<br />
              Address: 123 AI Street, San Francisco, CA 94105
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
