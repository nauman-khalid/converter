export interface SpreadsheetConversionOptions {
  delimiter?: string
  hasHeaders?: boolean
  encoding?: "UTF-8" | "UTF-16" | "ISO-8859-1"
  dateFormat?: string
  numberFormat?: string
  includeEmptyRows?: boolean
  maxRows?: number
  sheetName?: string
}

export interface CellData {
  value: string | number | boolean | Date | null
  type: "string" | "number" | "boolean" | "date" | "formula"
  format?: string
}

export interface SpreadsheetData {
  headers: string[]
  rows: CellData[][]
  metadata: {
    rowCount: number
    columnCount: number
    sheetName: string
    createdAt: string
  }
}

export class SpreadsheetProcessor {
  // Parse CSV content
  static parseCSV(content: string, options: SpreadsheetConversionOptions = {}): SpreadsheetData {
    const { delimiter = ",", hasHeaders = true, includeEmptyRows = false, maxRows } = options

    const lines = content.split(/\r?\n/)
    const rows: string[][] = []

    // Simple CSV parser (handles quoted fields)
    for (const line of lines) {
      if (!includeEmptyRows && !line.trim()) continue
      if (maxRows && rows.length >= maxRows) break

      const row: string[] = []
      let current = ""
      let inQuotes = false
      let i = 0

      while (i < line.length) {
        const char = line[i]
        const nextChar = line[i + 1]

        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            current += '"'
            i += 2
            continue
          }
          inQuotes = !inQuotes
        } else if (char === delimiter && !inQuotes) {
          row.push(current.trim())
          current = ""
        } else {
          current += char
        }
        i++
      }

      row.push(current.trim())
      rows.push(row)
    }

    const headers = hasHeaders && rows.length > 0 ? rows[0] : rows[0]?.map((_, i) => `Column ${i + 1}`) || []
    const dataRows = hasHeaders ? rows.slice(1) : rows

    // Convert to CellData format
    const cellRows: CellData[][] = dataRows.map((row) =>
      row.map((cell) => ({
        value: this.parseCell(cell),
        type: this.detectCellType(cell),
      })),
    )

    return {
      headers,
      rows: cellRows,
      metadata: {
        rowCount: cellRows.length,
        columnCount: headers.length,
        sheetName: options.sheetName || "Sheet1",
        createdAt: new Date().toISOString(),
      },
    }
  }

  // Parse TSV content
  static parseTSV(content: string, options: SpreadsheetConversionOptions = {}): SpreadsheetData {
    return this.parseCSV(content, { ...options, delimiter: "\t" })
  }

  // Convert JSON to spreadsheet data
  static parseJSON(content: string, options: SpreadsheetConversionOptions = {}): SpreadsheetData {
    try {
      const data = JSON.parse(content)

      if (!Array.isArray(data)) {
        throw new Error("JSON must be an array of objects")
      }

      if (data.length === 0) {
        return {
          headers: [],
          rows: [],
          metadata: {
            rowCount: 0,
            columnCount: 0,
            sheetName: options.sheetName || "Sheet1",
            createdAt: new Date().toISOString(),
          },
        }
      }

      // Extract headers from first object
      const firstItem = data[0]
      const headers = Object.keys(firstItem)

      // Convert objects to rows
      const cellRows: CellData[][] = data.map((item) =>
        headers.map((header) => {
          const value = item[header]
          return {
            value: value ?? null,
            type: this.detectCellType(String(value)),
          }
        }),
      )

      return {
        headers,
        rows: cellRows,
        metadata: {
          rowCount: cellRows.length,
          columnCount: headers.length,
          sheetName: options.sheetName || "Sheet1",
          createdAt: new Date().toISOString(),
        },
      }
    } catch (error) {
      throw new Error(`Invalid JSON format: ${error}`)
    }
  }

  // Convert spreadsheet data to CSV
  static toCSV(data: SpreadsheetData, options: SpreadsheetConversionOptions = {}): string {
    const { delimiter = ",", hasHeaders = true } = options
    let csv = ""

    // Add headers
    if (hasHeaders) {
      csv += data.headers.map((header) => this.escapeCSVField(header, delimiter)).join(delimiter) + "\n"
    }

    // Add data rows
    for (const row of data.rows) {
      const csvRow = row.map((cell) => this.escapeCSVField(this.formatCellValue(cell), delimiter)).join(delimiter)
      csv += csvRow + "\n"
    }

    return csv
  }

  // Convert spreadsheet data to TSV
  static toTSV(data: SpreadsheetData, options: SpreadsheetConversionOptions = {}): string {
    return this.toCSV(data, { ...options, delimiter: "\t" })
  }

  // Convert spreadsheet data to JSON
  static toJSON(data: SpreadsheetData, options: SpreadsheetConversionOptions = {}): string {
    const jsonData = data.rows.map((row) => {
      const obj: Record<string, any> = {}
      data.headers.forEach((header, index) => {
        const cell = row[index]
        obj[header] = cell ? cell.value : null
      })
      return obj
    })

    return JSON.stringify(jsonData, null, 2)
  }

  // Convert spreadsheet data to XML
  static toXML(data: SpreadsheetData, options: SpreadsheetConversionOptions = {}): string {
    const { sheetName = "Sheet1" } = options
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`
    xml += `<spreadsheet>\n`
    xml += `  <metadata>\n`
    xml += `    <sheetName>${this.escapeXML(data.metadata.sheetName)}</sheetName>\n`
    xml += `    <rowCount>${data.metadata.rowCount}</rowCount>\n`
    xml += `    <columnCount>${data.metadata.columnCount}</columnCount>\n`
    xml += `    <createdAt>${data.metadata.createdAt}</createdAt>\n`
    xml += `  </metadata>\n`
    xml += `  <data>\n`

    for (let i = 0; i < data.rows.length; i++) {
      xml += `    <row index="${i + 1}">\n`
      const row = data.rows[i]

      for (let j = 0; j < data.headers.length; j++) {
        const header = data.headers[j]
        const cell = row[j]
        const value = cell ? this.formatCellValue(cell) : ""

        xml += `      <cell column="${this.escapeXML(header)}" type="${cell?.type || "string"}">`
        xml += this.escapeXML(value)
        xml += `</cell>\n`
      }

      xml += `    </row>\n`
    }

    xml += `  </data>\n`
    xml += `</spreadsheet>\n`

    return xml
  }

  // Convert spreadsheet data to HTML table
  static toHTML(data: SpreadsheetData, options: SpreadsheetConversionOptions = {}): string {
    let html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n`
    html += `  <meta charset="UTF-8">\n`
    html += `  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n`
    html += `  <title>${data.metadata.sheetName}</title>\n`
    html += `  <style>\n`
    html += `    table { border-collapse: collapse; width: 100%; margin: 20px 0; }\n`
    html += `    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }\n`
    html += `    th { background-color: #f2f2f2; font-weight: bold; }\n`
    html += `    tr:nth-child(even) { background-color: #f9f9f9; }\n`
    html += `    .number { text-align: right; }\n`
    html += `    .date { text-align: center; }\n`
    html += `  </style>\n`
    html += `</head>\n<body>\n`
    html += `  <h1>${data.metadata.sheetName}</h1>\n`
    html += `  <table>\n`

    // Headers
    html += `    <thead>\n      <tr>\n`
    for (const header of data.headers) {
      html += `        <th>${this.escapeHTML(header)}</th>\n`
    }
    html += `      </tr>\n    </thead>\n`

    // Data rows
    html += `    <tbody>\n`
    for (const row of data.rows) {
      html += `      <tr>\n`
      for (const cell of row) {
        const value = cell ? this.formatCellValue(cell) : ""
        const className = cell?.type === "number" ? "number" : cell?.type === "date" ? "date" : ""
        html += `        <td${className ? ` class="${className}"` : ""}>${this.escapeHTML(value)}</td>\n`
      }
      html += `      </tr>\n`
    }
    html += `    </tbody>\n`

    html += `  </table>\n`
    html += `  <p><small>Generated on ${new Date().toLocaleString()}</small></p>\n`
    html += `</body>\n</html>`

    return html
  }

  // Helper methods
  private static parseCell(value: string): string | number | boolean | Date | null {
    if (!value || value.trim() === "") return null

    const trimmed = value.trim()

    // Boolean
    if (trimmed.toLowerCase() === "true") return true
    if (trimmed.toLowerCase() === "false") return false

    // Number
    const num = Number(trimmed)
    if (!isNaN(num) && isFinite(num)) return num

    // Date (basic detection)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{1,2}\/\d{1,2}\/\d{4}$/
    if (dateRegex.test(trimmed)) {
      const date = new Date(trimmed)
      if (!isNaN(date.getTime())) return date
    }

    return trimmed
  }

  private static detectCellType(value: string): "string" | "number" | "boolean" | "date" {
    if (!value || value.trim() === "") return "string"

    const trimmed = value.trim()

    if (trimmed.toLowerCase() === "true" || trimmed.toLowerCase() === "false") return "boolean"

    const num = Number(trimmed)
    if (!isNaN(num) && isFinite(num)) return "number"

    const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{1,2}\/\d{1,2}\/\d{4}$/
    if (dateRegex.test(trimmed)) return "date"

    return "string"
  }

  private static formatCellValue(cell: CellData): string {
    if (cell.value === null || cell.value === undefined) return ""

    if (cell.type === "date" && cell.value instanceof Date) {
      return cell.value.toISOString().split("T")[0]
    }

    return String(cell.value)
  }

  private static escapeCSVField(field: string, delimiter: string): string {
    if (field.includes(delimiter) || field.includes('"') || field.includes("\n")) {
      return `"${field.replace(/"/g, '""')}"`
    }
    return field
  }

  private static escapeHTML(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
  }

  private static escapeXML(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
  }

  // Get supported formats
  static getSupportedInputFormats() {
    return [
      { label: "CSV", value: "csv", extension: "csv", mimeType: "text/csv" },
      { label: "TSV", value: "tsv", extension: "tsv", mimeType: "text/tab-separated-values" },
      { label: "JSON", value: "json", extension: "json", mimeType: "application/json" },
      { label: "Text", value: "txt", extension: "txt", mimeType: "text/plain" },
    ]
  }

  static getSupportedOutputFormats() {
    return [
      { label: "CSV", value: "csv", extension: "csv" },
      { label: "TSV", value: "tsv", extension: "tsv" },
      { label: "JSON", value: "json", extension: "json" },
      { label: "XML", value: "xml", extension: "xml" },
      { label: "HTML Table", value: "html", extension: "html" },
    ]
  }
}

export const SUPPORTED_SPREADSHEET_TYPES = [
  "text/csv",
  "text/tab-separated-values",
  "application/json",
  "text/plain",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]
