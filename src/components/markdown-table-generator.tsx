"use client";

import { useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  Copy,
  Plus,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Check,
  Columns,
  Rows,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";

type Alignment = "left" | "center" | "right";

interface TableState {
  headers: string[];
  rows: string[][];
  alignments: Alignment[];
}

const DEFAULT_COLS = 3;
const DEFAULT_ROWS = 2;

function createDefaultTable(): TableState {
  return {
    headers: Array.from({ length: DEFAULT_COLS }, (_, i) => `Header ${i + 1}`),
    rows: Array.from({ length: DEFAULT_ROWS }, () =>
      Array.from({ length: DEFAULT_COLS }, () => "")
    ),
    alignments: Array.from({ length: DEFAULT_COLS }, () => "left" as Alignment),
  };
}

function generateMarkdown(table: TableState): string {
  const { headers, rows, alignments } = table;
  if (headers.length === 0) return "";

  const escaped = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

  const headerRow = `| ${headers.map((h) => escaped(h || " ")).join(" | ")} |`;

  const separatorRow = `| ${alignments
    .map((a) => {
      if (a === "center") return ":---:";
      if (a === "right") return "---:";
      return "---";
    })
    .join(" | ")} |`;

  const dataRows = rows.map(
    (row) => `| ${row.map((c) => escaped(c || " ")).join(" | ")} |`
  );

  return [headerRow, separatorRow, ...dataRows].join("\n");
}

function parseMarkdown(md: string): TableState | null {
  const lines = md
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) return null;

  const parseLine = (line: string): string[] =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  const headers = parseLine(lines[0]);
  const sepCells = parseLine(lines[1]);

  const alignments: Alignment[] = sepCells.map((c) => {
    const trimmed = c.trim();
    if (trimmed.startsWith(":") && trimmed.endsWith(":")) return "center";
    if (trimmed.endsWith(":")) return "right";
    return "left";
  });

  const rows = lines.slice(2).map((line) => {
    const cells = parseLine(line);
    while (cells.length < headers.length) cells.push("");
    return cells.slice(0, headers.length);
  });

  while (alignments.length < headers.length) alignments.push("left");

  return { headers, rows, alignments: alignments.slice(0, headers.length) };
}

function tableToCSV(table: TableState): string {
  const escapeCSV = (s: string) => {
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const headerLine = table.headers.map(escapeCSV).join(",");
  const dataLines = table.rows.map((row) => row.map(escapeCSV).join(","));
  return [headerLine, ...dataLines].join("\n");
}

const AlignIcon = ({ alignment }: { alignment: Alignment }) => {
  if (alignment === "center") return <AlignCenter className="h-3.5 w-3.5" />;
  if (alignment === "right") return <AlignRight className="h-3.5 w-3.5" />;
  return <AlignLeft className="h-3.5 w-3.5" />;
};

export function MarkdownTableGenerator() {
  const [table, setTable] = useState<TableState>(createDefaultTable);
  const [copied, setCopied] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const importRef = useRef<HTMLTextAreaElement>(null);

  const markdown = generateMarkdown(table);

  const updateHeader = useCallback((colIdx: number, value: string) => {
    setTable((prev) => {
      const headers = [...prev.headers];
      headers[colIdx] = value;
      return { ...prev, headers };
    });
  }, []);

  const updateCell = useCallback(
    (rowIdx: number, colIdx: number, value: string) => {
      setTable((prev) => {
        const rows = prev.rows.map((r) => [...r]);
        rows[rowIdx][colIdx] = value;
        return { ...prev, rows };
      });
    },
    []
  );

  const cycleAlignment = useCallback((colIdx: number) => {
    setTable((prev) => {
      const alignments = [...prev.alignments];
      const order: Alignment[] = ["left", "center", "right"];
      const current = order.indexOf(alignments[colIdx]);
      alignments[colIdx] = order[(current + 1) % 3];
      return { ...prev, alignments };
    });
  }, []);

  const addColumn = useCallback(() => {
    setTable((prev) => ({
      headers: [...prev.headers, `Header ${prev.headers.length + 1}`],
      rows: prev.rows.map((r) => [...r, ""]),
      alignments: [...prev.alignments, "left"],
    }));
  }, []);

  const removeColumn = useCallback((colIdx: number) => {
    setTable((prev) => {
      if (prev.headers.length <= 1) return prev;
      return {
        headers: prev.headers.filter((_, i) => i !== colIdx),
        rows: prev.rows.map((r) => r.filter((_, i) => i !== colIdx)),
        alignments: prev.alignments.filter((_, i) => i !== colIdx),
      };
    });
  }, []);

  const addRow = useCallback(() => {
    setTable((prev) => ({
      ...prev,
      rows: [...prev.rows, Array.from({ length: prev.headers.length }, () => "")],
    }));
  }, []);

  const removeRow = useCallback((rowIdx: number) => {
    setTable((prev) => {
      if (prev.rows.length <= 1) return prev;
      return {
        ...prev,
        rows: prev.rows.filter((_, i) => i !== rowIdx),
      };
    });
  }, []);

  const copyMarkdown = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      toast.success("Markdown copied to clipboard!");
      trackEvent("table_copied", { rows: table.rows.length, cols: table.headers.length });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  }, [markdown, table.rows.length, table.headers.length]);

  const handleImport = useCallback(() => {
    const parsed = parseMarkdown(importText);
    if (parsed) {
      setTable(parsed);
      setShowImport(false);
      setImportText("");
      toast.success("Markdown table imported!");
      trackEvent("table_imported");
    } else {
      toast.error("Could not parse markdown table. Check the format.");
    }
  }, [importText]);

  const exportCSV = useCallback(() => {
    const csv = tableToCSV(table);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "table.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV downloaded!");
    trackEvent("table_exported", { format: "csv" });
  }, [table]);

  const clearTable = useCallback(() => {
    setTable(createDefaultTable());
    toast.info("Table cleared");
    trackEvent("table_cleared");
  }, []);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-2"
      >
        <Button variant="outline" size="sm" onClick={addColumn} className="gap-1.5">
          <Columns className="h-4 w-4" />
          Add Column
        </Button>
        <Button variant="outline" size="sm" onClick={addRow} className="gap-1.5">
          <Rows className="h-4 w-4" />
          Add Row
        </Button>
        <div className="flex-1" />
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setShowImport(!showImport);
            setTimeout(() => importRef.current?.focus(), 100);
          }}
          className="gap-1.5"
        >
          <Upload className="h-4 w-4" />
          Import
        </Button>
        <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
        <Button variant="outline" size="sm" onClick={clearTable} className="gap-1.5 text-destructive hover:text-destructive">
          <RotateCcw className="h-4 w-4" />
          Clear
        </Button>
      </motion.div>

      {/* Import Panel */}
      {showImport && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="rounded-xl border border-border/50 bg-muted/30 p-4 space-y-3"
        >
          <p className="text-sm text-muted-foreground">
            Paste a markdown table below and click Import:
          </p>
          <textarea
            ref={importRef}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={`| Name | Age | City |\n| --- | --- | --- |\n| Alice | 30 | NYC |`}
            className="w-full h-32 rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-brand/50"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleImport} className="gap-1.5 bg-brand text-white hover:bg-brand/90">
              <Upload className="h-4 w-4" />
              Import Table
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowImport(false);
                setImportText("");
              }}
            >
              Cancel
            </Button>
          </div>
        </motion.div>
      )}

      {/* Grid Editor */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-border/50 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/50">
                <th className="w-10 border-b border-r border-border/30 p-1" />
                {table.headers.map((header, colIdx) => (
                  <th
                    key={colIdx}
                    className="border-b border-r border-border/30 p-0 min-w-[140px]"
                  >
                    <div className="flex items-center">
                      <input
                        type="text"
                        value={header}
                        onChange={(e) => updateHeader(colIdx, e.target.value)}
                        className="flex-1 bg-transparent px-3 py-2 text-sm font-semibold focus:outline-none focus:bg-brand/5"
                        placeholder="Header"
                      />
                      <button
                        type="button"
                        onClick={() => cycleAlignment(colIdx)}
                        className="p-1.5 hover:bg-accent rounded-md mx-0.5 text-muted-foreground hover:text-foreground transition-colors"
                        title={`Align: ${table.alignments[colIdx]}`}
                      >
                        <AlignIcon alignment={table.alignments[colIdx]} />
                      </button>
                      {table.headers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeColumn(colIdx)}
                          className="p-1.5 hover:bg-destructive/10 rounded-md mr-0.5 text-muted-foreground hover:text-destructive transition-colors"
                          title="Remove column"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
                <th className="w-10 border-b border-border/30 p-1">
                  <button
                    type="button"
                    onClick={addColumn}
                    className="p-1 hover:bg-accent rounded-md text-muted-foreground hover:text-foreground transition-colors"
                    title="Add column"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-muted/20 transition-colors">
                  <td className="border-b border-r border-border/30 p-1 text-center">
                    {table.rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRow(rowIdx)}
                        className="p-1 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive transition-colors"
                        title="Remove row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                  {row.map((cell, colIdx) => (
                    <td
                      key={colIdx}
                      className="border-b border-r border-border/30 p-0"
                    >
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) =>
                          updateCell(rowIdx, colIdx, e.target.value)
                        }
                        className="w-full bg-transparent px-3 py-2 text-sm focus:outline-none focus:bg-brand/5"
                        style={{
                          textAlign: table.alignments[colIdx],
                        }}
                        placeholder="..."
                      />
                    </td>
                  ))}
                  <td className="border-b border-border/30 p-1" />
                </tr>
              ))}
              {/* Add row button */}
              <tr>
                <td
                  colSpan={table.headers.length + 2}
                  className="p-1 text-center"
                >
                  <button
                    type="button"
                    onClick={addRow}
                    className="w-full py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/30 rounded-md transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Markdown Output */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            Generated Markdown
          </h3>
          <Button
            size="sm"
            onClick={copyMarkdown}
            className="gap-1.5 bg-gradient-to-r from-brand to-brand-accent text-white shadow-sm shadow-brand/20 hover:shadow-brand/30"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Markdown
              </>
            )}
          </Button>
        </div>
        <div className="rounded-xl border border-border/50 bg-muted/30 p-4 overflow-x-auto">
          <pre className="text-sm font-mono text-foreground whitespace-pre leading-relaxed">
            {markdown}
          </pre>
        </div>
      </motion.div>

      {/* Live Preview */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <h3 className="text-sm font-semibold text-foreground">Live Preview</h3>
        <div className="rounded-xl border border-border/50 bg-muted/30 p-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {table.headers.map((h, i) => (
                  <th
                    key={i}
                    className="border border-border/40 bg-muted/50 px-3 py-2 font-semibold"
                    style={{ textAlign: table.alignments[i] }}
                  >
                    {h || "\u00A0"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="border border-border/40 px-3 py-2"
                      style={{ textAlign: table.alignments[ci] }}
                    >
                      {cell || "\u00A0"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
