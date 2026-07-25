export function exportAllBenchmarksToJson(data: {
  runs: any[];
  searchSamples: any[];
  usability: any[];
  tasks: any[];
  validations: any[];
  exportedAt: string;
}): string {
  return JSON.stringify(data, null, 2);
}

export function downloadJson(filename: string, content: string): void {
  if (typeof window === "undefined" || !document) return;
  const blob = new Blob([content], { type: "application/json;charset=utf-8;" });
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
