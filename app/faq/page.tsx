import type { Metadata } from "next"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown } from "lucide-react"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "FAQ - ConvertPro",
  description: "Frequently asked questions about ConvertPro's file conversion services, features, and policies.",
}

const faqs = [
  {
    question: "What file formats do you support?",
    answer:
      "We support all major image formats including JPG, PNG, WebP, BMP, TIFF, and GIF. For PDFs, we can convert images to PDF and extract images from PDFs. We're constantly adding support for more formats.",
  },
  {
    question: "Is there a file size limit?",
    answer:
      "Free users can upload files up to 50MB each. Registered users get increased limits up to 100MB per file. For larger files or batch processing, please contact us about our enterprise solutions.",
  },
  {
    question: "How long are my files stored?",
    answer:
      "All uploaded and converted files are automatically deleted from our servers after 15 days. This ensures your privacy while giving you time to download your converted files.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No, you can use ConvertPro without creating an account. However, registered users get benefits like file history, increased upload limits, and priority processing.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes, we take security seriously. All file transfers use HTTPS encryption, files are processed in isolated environments, and everything is automatically deleted after 15 days. We never access or share your files.",
  },
  {
    question: "Can I convert multiple files at once?",
    answer:
      "Yes, our batch processing feature allows you to convert multiple files simultaneously. You can upload up to 20 files at once for conversion.",
  },
  {
    question: "What happens if my conversion fails?",
    answer:
      "If a conversion fails, you'll receive an error message explaining the issue. Common causes include corrupted files, unsupported formats, or files that are too large. Our support team is available to help troubleshoot.",
  },
  {
    question: "Do you offer an API?",
    answer:
      "We're currently developing an API for developers and businesses. Join our newsletter or contact us to be notified when it becomes available.",
  },
  {
    question: "Can I use ConvertPro for commercial purposes?",
    answer:
      "Yes, ConvertPro can be used for both personal and commercial purposes. For high-volume commercial use, we offer enterprise plans with additional features and support.",
  },
  {
    question: "How do I delete my account?",
    answer:
      "You can delete your account anytime from your profile settings. This will permanently remove your account and all associated data from our servers.",
  },
]

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader title="FAQ" description="Frequently asked questions about ConvertPro" />

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Frequently Asked Questions</h1>
          <p className="text-xl text-muted-foreground">Find quick answers to common questions about ConvertPro</p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Collapsible key={index} className="border rounded-lg">
                <CollapsibleTrigger className="flex w-full items-center justify-between p-6 text-left hover:bg-muted/50 transition-colors">
                  <h3 className="text-lg font-semibold">{faq.question}</h3>
                  <ChevronDown className="h-5 w-5 transition-transform duration-200 data-[state=open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent className="px-6 pb-6">
                  <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>

          {/* Contact Section */}
          <div className="mt-16 text-center bg-muted/30 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-4">Still have questions?</h2>
            <p className="text-muted-foreground mb-6">
              Can't find what you're looking for? Our support team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/contact"
                className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Contact Support
              </a>
              <a
                href="mailto:support@convertpro.com"
                className="inline-flex items-center justify-center rounded-md border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                Email Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
