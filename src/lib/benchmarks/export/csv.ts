import { ImportBenchmark } from "../types";
import { calculatePercentage } from "../statistics/calculations";

export function exportRunsToCsv(runs: ImportBenchmark[]): string {
  const headers = [
    "dataset",
    "size_mb",
    "messages",
    "attachments",
    "success_rate",
    "processing_ms",
    "emails_sec",
    "mb_sec",
    "time_to_first_ms"
  ];

  const rows = runs.map(run => {
    const sizeMb = (run.fileSizeBytes / (1024 * 1024)).toFixed(2);
    const totalMsg = (run.successfulMessages + run.partialMessages + run.failedMessages) || run.totalMessages || 0;
    const successRate = totalMsg > 0 ? calculatePercentage(run.successfulMessages, totalMsg) : 0;

    return [
      `"${run.datasetName || 'Unknown'}"`,
      sizeMb,
      totalMsg,
      run.attachmentsDetected || 0,
      successRate,
      run.processingTimeMs ? Math.round(run.processingTimeMs) : "",
      run.emailsPerSecond ? run.emailsPerSecond.toFixed(2) : "",
      run.mbPerSecond ? run.mbPerSecond.toFixed(2) : "",
      run.timeToFirstMessageMs ? Math.round(run.timeToFirstMessageMs) : ""
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

export function downloadCsv(filename: string, content: string): void {
  if (typeof window === "undefined" || !document) return;
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
