import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "Terms of Service - ConvertPro",
  description:
    "ConvertPro's terms of service outlining the rules and guidelines for using our file conversion platform.",
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader title="Terms of Service" description="Rules and guidelines for using our file conversion platform" />
      <div className="container mx-auto max-w-4xl px-4 py-16">
        <p className="text-muted-foreground mb-8">Last updated: December 2024</p>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                By accessing and using ConvertPro, you accept and agree to be bound by the terms and provision of this
                agreement. If you do not agree to abide by the above, please do not use this service.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Service Description</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>ConvertPro provides online file conversion services, including but not limited to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Image format conversion (JPG, PNG, WebP, BMP, TIFF, GIF)</li>
                <li>PDF creation and manipulation</li>
                <li>Image resizing and cropping</li>
                <li>File compression and optimization</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. User Responsibilities</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>You agree to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Use the service only for lawful purposes</li>
                <li>Not upload copyrighted material without permission</li>
                <li>Not upload malicious files or content</li>
                <li>Not attempt to reverse engineer or hack our systems</li>
                <li>Respect file size and usage limits</li>
                <li>Provide accurate information when creating an account</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. File Handling and Storage</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong>File Processing:</strong> Files uploaded to our service are processed automatically and
                temporarily stored for conversion purposes.
              </p>
              <p>
                <strong>Automatic Deletion:</strong> All uploaded and converted files are automatically deleted from our
                servers after 15 days.
              </p>
              <p>
                <strong>File Limits:</strong> We reserve the right to impose reasonable limits on file sizes and daily
                usage to ensure service quality for all users.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Intellectual Property</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong>Your Content:</strong> You retain all rights to files you upload. We do not claim ownership of
                your content.
              </p>
              <p>
                <strong>Our Service:</strong> The ConvertPro platform, including its design, functionality, and code, is
                protected by copyright and other intellectual property laws.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Service Availability</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                While we strive for 99.9% uptime, we cannot guarantee uninterrupted service. We reserve the right to
                modify, suspend, or discontinue the service with reasonable notice.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Limitation of Liability</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>ConvertPro is provided "as is" without warranties of any kind. We are not liable for:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Loss of data or files</li>
                <li>Service interruptions</li>
                <li>Indirect or consequential damages</li>
                <li>Issues arising from user misuse</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Account Termination</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We reserve the right to terminate accounts that violate these terms or engage in abusive behavior. Users
                may delete their accounts at any time.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Changes to Terms</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We may update these terms from time to time. Continued use of the service after changes constitutes
                acceptance of the new terms.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Contact Information</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>For questions about these terms, please contact us at:</p>
              <p>
                Email:{" "}
                <a href="mailto:legal@convertpro.com" className="text-primary hover:underline">
                  legal@convertpro.com
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
