"use client";

import { Download, FileText, FileDown, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { exportToPdf } from "@/lib/export-pdf";
import { exportToDocx } from "@/lib/export-docx";
import { copyMarkdownToClipboard } from "@/lib/export-md";
import type { ResearchResult } from "@/lib/types";
import { toast } from "@/stores/toast-store";

interface ExportButtonsProps {
  research: ResearchResult;
}

export function ExportButtons({ research }: ExportButtonsProps) {
  const handlePdfExport = () => {
    try {
      exportToPdf(research);
      toast.success("PDF exportiert");
    } catch {
      toast.error("Fehler beim PDF-Export");
    }
  };

  const handleDocxExport = async () => {
    try {
      await exportToDocx(research);
      toast.success("DOCX exportiert");
    } catch {
      toast.error("Fehler beim DOCX-Export");
    }
  };

  const handleMarkdownCopy = async () => {
    const success = await copyMarkdownToClipboard(research);
    if (success) {
      toast.success("Markdown kopiert");
    } else {
      toast.error("Fehler beim Kopieren");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Exportieren
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handlePdfExport}>
          <FileDown className="mr-2 h-4 w-4" />
          Als PDF exportieren
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDocxExport}>
          <FileText className="mr-2 h-4 w-4" />
          Als Word exportieren
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleMarkdownCopy}>
          <Copy className="mr-2 h-4 w-4" />
          Als Markdown kopieren
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
