"use client"

import Link from "next/link"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Moon, Sun, Menu, X, ChevronDown, ImageIcon, FileText, FileSpreadsheet, MoreHorizontal } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { UserMenu } from "@/components/user-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Navigation() {
  const { theme, setTheme } = useTheme()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const morePages = [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ]

  const toolCategories = [
    {
      label: "Image Tools",
      icon: ImageIcon,
      tools: [
        { href: "/image-converter", label: "Image Converter" },
        { href: "/image-cropper", label: "Image Cropper" },
        { href: "/image-resizer", label: "Image Resizer" },
        { href: "/image-to-pdf", label: "Image to PDF" },
        { href: "/watermark-remover", label: "Watermark Remover" }, // Added watermark remover to image tools
      ],
    },
    {
      label: "PDF Tools",
      icon: FileText,
      tools: [
        { href: "/pdf-to-images", label: "PDF to Images" },
        { href: "/pdf-merger", label: "PDF Merger" },
      ],
    },
    {
      label: "Document Tools",
      icon: FileText,
      tools: [
        { href: "/document-converter", label: "Document Converter" },
        { href: "/text-converter", label: "Text Converter" },
        { href: "/spreadsheet-converter", label: "Spreadsheet Converter" },
      ],
    },
    {
      label: "Spreadsheet Tools",
      icon: FileSpreadsheet,
      tools: [{ href: "/spreadsheet-converter", label: "Spreadsheet Converter" }],
    },
  ]

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-amber-500 rounded-md flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm transform rotate-12"></div>
            </div>
            <span className="text-xl font-bold text-foreground">ConvertPro</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-1 text-sm font-medium">
                  <span>Tools</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {toolCategories.map((category, categoryIndex) => (
                  <div key={category.label}>
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">{category.label}</div>
                    {category.tools.map((tool) => (
                      <DropdownMenuItem key={tool.href} asChild>
                        <Link href={tool.href} className="w-full">
                          {tool.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    {categoryIndex < toolCategories.length - 1 && <DropdownMenuSeparator />}
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href="/faq"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              FAQ
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-1 text-sm font-medium">
                  <MoreHorizontal className="h-4 w-4" />
                  <span>More</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {morePages.map((item) => (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link href={item.href} className="w-full">
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2">
              <UserMenu />
            </div>

            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>

            {/* Mobile Menu Button */}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300 ease-in-out",
            isMenuOpen ? "max-h-96 pb-4" : "max-h-0",
          )}
        >
          <div className="flex flex-col space-y-2 pt-4">
            <div className="space-y-3">
              <div className="text-sm font-semibold text-muted-foreground">Tools</div>
              {toolCategories.map((category) => (
                <div key={category.label} className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground flex items-center space-x-2 pl-2">
                    <category.icon className="h-3 w-3" />
                    <span>{category.label}</span>
                  </div>
                  {category.tools.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors py-1 pl-6 block"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {tool.label}
                    </Link>
                  ))}
                </div>
              ))}
            </div>

            <div className="border-t pt-3 mt-3">
              <Link
                href="/faq"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2 block"
                onClick={() => setIsMenuOpen(false)}
              >
                FAQ
              </Link>

              <div className="text-sm font-semibold text-muted-foreground mt-3 mb-2">More</div>
              {morePages.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2 block pl-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
