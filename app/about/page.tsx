import type { Metadata } from "next"
import { Shield, Zap, Users, Award, Target, Heart } from "lucide-react"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "About Us - ConvertPro",
  description:
    "Learn about ConvertPro's mission to provide professional file conversion tools for businesses and individuals.",
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader title="About ConvertPro" description="Learn about our mission and values" />

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">About ConvertPro</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            We're on a mission to make file conversion simple, secure, and accessible for everyone. From small
            businesses to enterprise teams, ConvertPro delivers professional-grade tools that save time and enhance
            productivity.
          </p>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">Our Core Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Security First</h3>
              <p className="text-muted-foreground">
                Your files are processed securely with automatic deletion after 15 days. We never store or access your
                personal content.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Lightning Fast</h3>
              <p className="text-muted-foreground">
                Advanced processing algorithms ensure your conversions complete quickly without compromising quality.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">User-Centric</h3>
              <p className="text-muted-foreground">
                Every feature is designed with user experience in mind, making complex conversions simple and intuitive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Our Story</h2>
              <p className="text-muted-foreground mb-4">
                ConvertPro was born from a simple frustration: existing file conversion tools were either too basic, too
                expensive, or compromised on security. We believed there had to be a better way.
              </p>
              <p className="text-muted-foreground mb-4">
                Founded in 2024, we set out to create a platform that combines enterprise-grade functionality with
                consumer-friendly design. Today, thousands of users trust ConvertPro for their daily file conversion
                needs.
              </p>
              <p className="text-muted-foreground">
                We're just getting started. Our roadmap includes AI-powered optimization, batch processing enhancements,
                and integrations with popular productivity tools.
              </p>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Mission</h3>
                  <p className="text-sm text-muted-foreground">Democratize professional file conversion</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Vision</h3>
                  <p className="text-sm text-muted-foreground">Be the go-to platform for all file operations</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Values</h3>
                  <p className="text-sm text-muted-foreground">Security, simplicity, and user empowerment</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
