import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "Privacy Policy - ConvertPro",
  description: "ConvertPro's privacy policy explaining how we collect, use, and protect your personal information.",
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader title="Privacy Policy" description="How we collect, use, and protect your personal information" />
      <div className="container mx-auto max-w-4xl px-4 py-16">
        <p className="text-muted-foreground mb-8">Last updated: December 2024</p>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong>Files You Upload:</strong> We temporarily process the files you upload for conversion purposes.
                These files are automatically deleted from our servers after 15 days.
              </p>
              <p>
                <strong>Account Information:</strong> If you create an account, we collect your email address and
                encrypted password. This helps us provide personalized features and file history.
              </p>
              <p>
                <strong>Usage Data:</strong> We collect anonymous usage statistics to improve our service, including
                conversion types, file sizes, and performance metrics.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. How We Use Your Information</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>We use your information to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Process your file conversions</li>
                <li>Provide customer support</li>
                <li>Improve our service quality</li>
                <li>Send important service updates (if you have an account)</li>
                <li>Prevent abuse and ensure security</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Data Security</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>We implement industry-standard security measures to protect your data:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>All data transmission is encrypted using HTTPS</li>
                <li>Files are processed in secure, isolated environments</li>
                <li>Automatic file deletion after 15 days</li>
                <li>Regular security audits and updates</li>
                <li>Access controls and monitoring</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Data Sharing</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>We do not sell, trade, or share your personal information with third parties, except:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>When required by law or legal process</li>
                <li>To protect our rights, property, or safety</li>
                <li>
                  With service providers who help us operate our platform (under strict confidentiality agreements)
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Your Rights</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Access your personal information</li>
                <li>Correct inaccurate information</li>
                <li>Delete your account and associated data</li>
                <li>Export your data</li>
                <li>Opt out of non-essential communications</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Cookies and Tracking</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We use essential cookies to provide our service and optional cookies to improve your experience. You can
                control cookie preferences in your browser settings.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Changes to This Policy</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We may update this privacy policy from time to time. We'll notify you of significant changes via email
                (if you have an account) or through our website.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Contact Us</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>If you have questions about this privacy policy, please contact us at:</p>
              <p>
                Email:{" "}
                <a href="mailto:privacy@convertpro.com" className="text-primary hover:underline">
                  privacy@convertpro.com
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
