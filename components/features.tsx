"use client"

import { Shield, Zap, Cloud, Users } from "lucide-react"
import { motion } from "framer-motion"

const features = [
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "Your files are processed securely and automatically deleted after 15 days. We never store your personal data.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Advanced processing algorithms ensure your conversions are completed in seconds, not minutes.",
  },
  {
    icon: Cloud,
    title: "Cloud Storage",
    description: "Optional Supabase integration allows you to save and access your converted files from anywhere.",
  },
  {
    icon: Users,
    title: "No Registration Required",
    description: "Start converting immediately. Sign up is optional and only needed for cloud storage features.",
  },
]

export function Features() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Why Choose ConvertPro?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Built for professionals who need reliable, fast, and secure file conversion
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="text-center group cursor-default"
            >
              <motion.div
                className="flex justify-center mb-4"
                whileHover={{ rotate: 5 }}
                transition={{ duration: 0.3 }}
              >
                <div className="p-3 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
              </motion.div>
              <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
