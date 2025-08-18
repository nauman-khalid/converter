export interface TextConversionOptions {
  indentSize?: number
  lineEndings?: "LF" | "CRLF" | "CR"
  encoding?: "UTF-8" | "ASCII" | "ISO-8859-1"
  addTimestamp?: boolean
  addLineNumbers?: boolean
  wrapLines?: boolean
  maxLineLength?: number
}

export class TextProcessor {
  // Convert text to various programming languages
  static textToJavaScript(text: string, options: TextConversionOptions = {}): string {
    const { addTimestamp = false, indentSize = 2 } = options
    const indent = " ".repeat(indentSize)
    const lines = text.split("\n")

    let jsContent = ""
    if (addTimestamp) {
      jsContent += `// Generated on: ${new Date().toISOString()}\n\n`
    }

    jsContent += `const textContent = [\n`
    lines.forEach((line, index) => {
      const escapedLine = line.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")
      jsContent += `${indent}"${escapedLine}"${index < lines.length - 1 ? "," : ""}\n`
    })
    jsContent += `];\n\n`
    jsContent += `// Usage example:\n`
    jsContent += `textContent.forEach((line, index) => {\n`
    jsContent += `${indent}console.log(\`Line \${index + 1}: \${line}\`);\n`
    jsContent += `});\n`

    return jsContent
  }

  static textToPython(text: string, options: TextConversionOptions = {}): string {
    const { addTimestamp = false, indentSize = 4 } = options
    const indent = " ".repeat(indentSize)
    const lines = text.split("\n")

    let pyContent = ""
    if (addTimestamp) {
      pyContent += `# Generated on: ${new Date().toISOString()}\n\n`
    }

    pyContent += `#!/usr/bin/env python3\n`
    pyContent += `"""\nGenerated Python script from text content\n"""\n\n`
    pyContent += `def main():\n`
    pyContent += `${indent}"""Main function to process text content"""\n`
    pyContent += `${indent}text_lines = [\n`

    lines.forEach((line, index) => {
      const escapedLine = line.replace(/\\/g, "\\\\").replace(/"/g, '\\"')
      pyContent += `${indent}${indent}"${escapedLine}"${index < lines.length - 1 ? "," : ""}\n`
    })

    pyContent += `${indent}]\n\n`
    pyContent += `${indent}for i, line in enumerate(text_lines, 1):\n`
    pyContent += `${indent}${indent}print(f"Line {i}: {line}")\n\n`
    pyContent += `if __name__ == "__main__":\n`
    pyContent += `${indent}main()\n`

    return pyContent
  }

  static textToJava(text: string, className = "TextProcessor", options: TextConversionOptions = {}): string {
    const { addTimestamp = false, indentSize = 4 } = options
    const indent = " ".repeat(indentSize)
    const lines = text.split("\n")

    let javaContent = ""
    if (addTimestamp) {
      javaContent += `// Generated on: ${new Date().toISOString()}\n\n`
    }

    javaContent += `public class ${className} {\n`
    javaContent += `${indent}private static final String[] TEXT_LINES = {\n`

    lines.forEach((line, index) => {
      const escapedLine = line.replace(/\\/g, "\\\\").replace(/"/g, '\\"')
      javaContent += `${indent}${indent}"${escapedLine}"${index < lines.length - 1 ? "," : ""}\n`
    })

    javaContent += `${indent}};\n\n`
    javaContent += `${indent}public static void main(String[] args) {\n`
    javaContent += `${indent}${indent}for (int i = 0; i < TEXT_LINES.length; i++) {\n`
    javaContent += `${indent}${indent}${indent}System.out.println("Line " + (i + 1) + ": " + TEXT_LINES[i]);\n`
    javaContent += `${indent}${indent}}\n`
    javaContent += `${indent}}\n`
    javaContent += `}\n`

    return javaContent
  }

  static textToSQL(text: string, tableName = "text_data", options: TextConversionOptions = {}): string {
    const { addTimestamp = false } = options
    const lines = text.split("\n").filter((line) => line.trim())

    let sqlContent = ""
    if (addTimestamp) {
      sqlContent += `-- Generated on: ${new Date().toISOString()}\n\n`
    }

    sqlContent += `-- Create table for text data\n`
    sqlContent += `CREATE TABLE IF NOT EXISTS ${tableName} (\n`
    sqlContent += `    id INTEGER PRIMARY KEY AUTOINCREMENT,\n`
    sqlContent += `    line_number INTEGER NOT NULL,\n`
    sqlContent += `    content TEXT NOT NULL,\n`
    sqlContent += `    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n`
    sqlContent += `);\n\n`

    sqlContent += `-- Insert text data\n`
    lines.forEach((line, index) => {
      const escapedLine = line.replace(/'/g, "''")
      sqlContent += `INSERT INTO ${tableName} (line_number, content) VALUES (${index + 1}, '${escapedLine}');\n`
    })

    sqlContent += `\n-- Query examples\n`
    sqlContent += `-- SELECT * FROM ${tableName} ORDER BY line_number;\n`
    sqlContent += `-- SELECT COUNT(*) as total_lines FROM ${tableName};\n`
    sqlContent += `-- SELECT * FROM ${tableName} WHERE content LIKE '%keyword%';\n`

    return sqlContent
  }

  static textToXML(text: string, rootElement = "document", options: TextConversionOptions = {}): string {
    const { addTimestamp = false } = options
    const lines = text.split("\n")

    let xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n`
    if (addTimestamp) {
      xmlContent += `<!-- Generated on: ${new Date().toISOString()} -->\n`
    }

    xmlContent += `<${rootElement}>\n`
    xmlContent += `  <metadata>\n`
    xmlContent += `    <lineCount>${lines.length}</lineCount>\n`
    xmlContent += `    <characterCount>${text.length}</characterCount>\n`
    xmlContent += `    <createdAt>${new Date().toISOString()}</createdAt>\n`
    xmlContent += `  </metadata>\n`
    xmlContent += `  <content>\n`

    lines.forEach((line, index) => {
      const escapedLine = line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")

      xmlContent += `    <line number="${index + 1}">${escapedLine}</line>\n`
    })

    xmlContent += `  </content>\n`
    xmlContent += `</${rootElement}>\n`

    return xmlContent
  }

  static textToYAML(text: string, options: TextConversionOptions = {}): string {
    const { addTimestamp = false } = options
    const lines = text.split("\n")

    let yamlContent = ""
    if (addTimestamp) {
      yamlContent += `# Generated on: ${new Date().toISOString()}\n\n`
    }

    yamlContent += `document:\n`
    yamlContent += `  metadata:\n`
    yamlContent += `    lineCount: ${lines.length}\n`
    yamlContent += `    characterCount: ${text.length}\n`
    yamlContent += `    createdAt: "${new Date().toISOString()}"\n`
    yamlContent += `  content:\n`

    lines.forEach((line, index) => {
      const yamlLine =
        line.includes(":") || line.includes("-") || line.includes("|") ? `"${line.replace(/"/g, '\\"')}"` : line
      yamlContent += `    - line: ${index + 1}\n`
      yamlContent += `      text: ${yamlLine}\n`
    })

    return yamlContent
  }

  static textToMarkdown(text: string, title = "Document", options: TextConversionOptions = {}): string {
    const { addTimestamp = false, addLineNumbers = false } = options
    const lines = text.split("\n")

    let markdown = `# ${title}\n\n`

    if (addTimestamp) {
      markdown += `*Generated on: ${new Date().toLocaleString()}*\n\n`
    }

    let inCodeBlock = false
    const listLevel = 0

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      if (!trimmedLine) {
        markdown += "\n"
        return
      }

      // Detect code blocks
      if (trimmedLine.includes("function") || trimmedLine.includes("class") || trimmedLine.includes("def ")) {
        if (!inCodeBlock) {
          markdown += "```\n"
          inCodeBlock = true
        }
      }

      // Add line numbers if requested
      const linePrefix = addLineNumbers ? `${index + 1}. ` : ""

      // Format different types of content
      if (trimmedLine.match(/^#+\s/)) {
        // Already a heading
        markdown += `${linePrefix}${line}\n`
      } else if (trimmedLine.match(/^[-*+]\s/)) {
        // List item
        markdown += `${linePrefix}${line}\n`
      } else if (trimmedLine.match(/^\d+\.\s/)) {
        // Numbered list
        markdown += `${linePrefix}${line}\n`
      } else if (trimmedLine.length < 60 && !trimmedLine.includes(".") && index > 0) {
        // Likely a heading
        markdown += `\n## ${linePrefix}${trimmedLine}\n\n`
      } else {
        // Regular paragraph
        if (inCodeBlock && !trimmedLine.includes("function") && !trimmedLine.includes("class")) {
          markdown += "```\n\n"
          inCodeBlock = false
        }
        markdown += `${linePrefix}${line}\n\n`
      }
    })

    if (inCodeBlock) {
      markdown += "```\n"
    }

    return markdown
  }

  static textToLaTeX(text: string, title = "Document", options: TextConversionOptions = {}): string {
    const { addTimestamp = false } = options
    const lines = text.split("\n")

    let latexContent = `\\documentclass{article}\n`
    latexContent += `\\usepackage[utf8]{inputenc}\n`
    latexContent += `\\usepackage{geometry}\n`
    latexContent += `\\geometry{margin=1in}\n\n`
    latexContent += `\\title{${title.replace(/[{}]/g, "")}}\n`
    latexContent += `\\author{Generated Document}\n`

    if (addTimestamp) {
      latexContent += `\\date{${new Date().toLocaleDateString()}}\n`
    } else {
      latexContent += `\\date{}\n`
    }

    latexContent += `\n\\begin{document}\n`
    latexContent += `\\maketitle\n\n`

    lines.forEach((line) => {
      if (line.trim()) {
        const escapedLine = line
          .replace(/\\/g, "\\textbackslash{}")
          .replace(/[{}]/g, "")
          .replace(/[#$%&_]/g, (match) => `\\${match}`)
          .replace(/\^/g, "\\textasciicircum{}")
          .replace(/~/g, "\\textasciitilde{}")

        latexContent += `${escapedLine}\n\n`
      } else {
        latexContent += `\\par\n`
      }
    })

    latexContent += `\\end{document}\n`

    return latexContent
  }

  // Get supported output formats for text conversion
  static getSupportedFormats() {
    return [
      { label: "JavaScript", value: "js", extension: "js", language: "javascript" },
      { label: "Python", value: "py", extension: "py", language: "python" },
      { label: "Java", value: "java", extension: "java", language: "java" },
      { label: "SQL", value: "sql", extension: "sql", language: "sql" },
      { label: "HTML", value: "html", extension: "html", language: "html" },
      { label: "XML", value: "xml", extension: "xml", language: "xml" },
      { label: "JSON", value: "json", extension: "json", language: "json" },
      { label: "YAML", value: "yaml", extension: "yaml", language: "yaml" },
      { label: "Markdown", value: "md", extension: "md", language: "markdown" },
      { label: "LaTeX", value: "tex", extension: "tex", language: "latex" },
      { label: "CSV", value: "csv", extension: "csv", language: "csv" },
      { label: "Plain Text", value: "txt", extension: "txt", language: "text" },
    ]
  }

  // Format text with various options
  static formatText(text: string, options: TextConversionOptions): string {
    let formatted = text

    // Handle line endings
    if (options.lineEndings === "CRLF") {
      formatted = formatted.replace(/\r?\n/g, "\r\n")
    } else if (options.lineEndings === "CR") {
      formatted = formatted.replace(/\r?\n/g, "\r")
    } else {
      formatted = formatted.replace(/\r\n?/g, "\n")
    }

    // Add line numbers
    if (options.addLineNumbers) {
      const lines = formatted.split(/\r?\n/)
      formatted = lines
        .map((line, index) => `${(index + 1).toString().padStart(3, " ")}: ${line}`)
        .join(options.lineEndings === "CRLF" ? "\r\n" : options.lineEndings === "CR" ? "\r" : "\n")
    }

    // Wrap lines
    if (options.wrapLines && options.maxLineLength) {
      const lines = formatted.split(/\r?\n/)
      const wrappedLines: string[] = []

      lines.forEach((line) => {
        if (line.length <= options.maxLineLength!) {
          wrappedLines.push(line)
        } else {
          const words = line.split(" ")
          let currentLine = ""

          words.forEach((word) => {
            if ((currentLine + " " + word).length <= options.maxLineLength!) {
              currentLine += (currentLine ? " " : "") + word
            } else {
              if (currentLine) wrappedLines.push(currentLine)
              currentLine = word
            }
          })

          if (currentLine) wrappedLines.push(currentLine)
        }
      })

      formatted = wrappedLines.join(
        options.lineEndings === "CRLF" ? "\r\n" : options.lineEndings === "CR" ? "\r" : "\n",
      )
    }

    return formatted
  }
}

export const SUPPORTED_TEXT_TYPES = ["text/plain", "text/html", "text/css", "text/javascript", "application/json"]
