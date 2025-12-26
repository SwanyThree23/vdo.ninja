import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import {
  ShieldCheckIcon,
  LockClosedIcon,
  ServerIcon,
  KeyIcon,
  DocumentCheckIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'

const securityFeatures = [
  {
    name: 'Data Encryption',
    description: 'All data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption.',
    icon: LockClosedIcon,
  },
  {
    name: 'SOC 2 Type II',
    description: 'We are actively working toward SOC 2 Type II certification to ensure the highest security standards.',
    icon: ShieldCheckIcon,
  },
  {
    name: 'Secure Infrastructure',
    description: 'Hosted on enterprise-grade cloud infrastructure with 99.9% uptime SLA and geo-redundancy.',
    icon: ServerIcon,
  },
  {
    name: 'Access Controls',
    description: 'Role-based access control (RBAC) and multi-factor authentication for all accounts.',
    icon: KeyIcon,
  },
  {
    name: 'Compliance',
    description: 'GDPR, CCPA, and HIPAA compliant data handling with regular third-party audits.',
    icon: DocumentCheckIcon,
  },
  {
    name: 'Security Team',
    description: 'Dedicated security team monitoring for threats 24/7 with rapid incident response.',
    icon: UserGroupIcon,
  },
]

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-16">
        {/* Hero */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
            <ShieldCheckIcon className="mx-auto h-16 w-16 text-green-400" />
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Security at AI Studio Pro
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-300">
              Your data security is our top priority. We implement enterprise-grade security
              measures to protect your information and ensure compliance with global standards.
            </p>
          </div>
        </div>

        {/* Security Features */}
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {securityFeatures.map((feature) => (
              <div key={feature.name} className="card-hover">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{feature.name}</h3>
                <p className="mt-2 text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <div className="prose prose-gray max-w-none">
            <h2>Infrastructure Security</h2>
            <p>
              AI Studio Pro is built on a foundation of security-first principles:
            </p>
            <ul>
              <li>
                <strong>Cloud Infrastructure:</strong> We use leading cloud providers with ISO 27001,
                SOC 2, and other certifications. Our infrastructure is deployed across multiple
                availability zones for redundancy.
              </li>
              <li>
                <strong>Network Security:</strong> All network traffic is encrypted. We use Web
                Application Firewalls (WAF), DDoS protection, and intrusion detection systems.
              </li>
              <li>
                <strong>Container Security:</strong> Our applications run in isolated containers
                with minimal privileges. Images are scanned for vulnerabilities before deployment.
              </li>
            </ul>

            <h2>Application Security</h2>
            <ul>
              <li>
                <strong>Authentication:</strong> Industry-standard JWT tokens with short expiry,
                bcrypt password hashing with appropriate work factors, and account lockout after
                failed attempts.
              </li>
              <li>
                <strong>Authorization:</strong> Role-based access control ensures users can only
                access their own data. API endpoints are protected with rate limiting.
              </li>
              <li>
                <strong>Input Validation:</strong> All user input is validated and sanitized to
                prevent injection attacks (SQL, XSS, CSRF).
              </li>
              <li>
                <strong>Security Headers:</strong> We implement all recommended security headers
                including CSP, HSTS, X-Frame-Options, and more.
              </li>
            </ul>

            <h2>Data Protection</h2>
            <ul>
              <li>
                <strong>Encryption:</strong> TLS 1.3 for data in transit, AES-256 for data at rest.
                Encryption keys are managed using hardware security modules (HSMs).
              </li>
              <li>
                <strong>Backups:</strong> Automated daily backups with point-in-time recovery.
                Backups are encrypted and stored in geographically separate locations.
              </li>
              <li>
                <strong>Data Retention:</strong> We only retain data as long as necessary. Users
                can request data deletion at any time.
              </li>
            </ul>

            <h2>Compliance</h2>
            <p>
              We maintain compliance with major data protection regulations:
            </p>
            <ul>
              <li>
                <strong>GDPR:</strong> Full compliance with European data protection requirements,
                including data portability and right to erasure.
              </li>
              <li>
                <strong>CCPA:</strong> California Consumer Privacy Act compliance with transparent
                data handling practices.
              </li>
              <li>
                <strong>SOC 2:</strong> We are actively pursuing SOC 2 Type II certification.
              </li>
            </ul>

            <h2>Incident Response</h2>
            <p>
              Our security team maintains a comprehensive incident response plan:
            </p>
            <ul>
              <li>24/7 security monitoring and alerting</li>
              <li>Documented incident response procedures</li>
              <li>Regular tabletop exercises and drills</li>
              <li>Post-incident reviews and process improvements</li>
              <li>Customer notification within 72 hours of confirmed breaches</li>
            </ul>

            <h2>Responsible Disclosure</h2>
            <p>
              We welcome security researchers to report vulnerabilities responsibly. Please email
              security concerns to{' '}
              <a href="mailto:security@aistudio.pro">security@aistudio.pro</a>. We commit to:
            </p>
            <ul>
              <li>Acknowledging reports within 24 hours</li>
              <li>Providing regular updates on remediation progress</li>
              <li>Not pursuing legal action against good-faith researchers</li>
              <li>Public acknowledgment (if desired) after fixes are deployed</li>
            </ul>

            <h2>Contact</h2>
            <p>
              For security-related inquiries, please contact our security team at{' '}
              <a href="mailto:security@aistudio.pro">security@aistudio.pro</a>.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
