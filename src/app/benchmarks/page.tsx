import { BenchmarkDashboard } from "@/components/benchmarks/BenchmarkDashboard";
import type { Metadata } from "next";

export const metadata = {
  title: "Testing & Evaluation Portal | MBOX Viewer",
  description: "Comprehensive engineering evaluation of parsing accuracy, browser streaming performance, forensic correctness, reliability, and usability.",
};

export default function BenchmarksPage() {
  return <BenchmarkDashboard />;
}
