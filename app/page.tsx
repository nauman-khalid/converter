import { Navigation } from "@/components/navigation"
import { Hero } from "@/components/hero"
import { Features } from "@/components/features"
import { Footer } from "@/components/footer"
import { ToolsGrid } from "@/components/tools-grid"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <Hero />
        <ToolsGrid />
        <Features />
      </main>
      <Footer />
    </div>
  )
}
