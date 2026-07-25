import { UsabilityEvaluationForm } from "@/components/benchmarks/UsabilityEvaluationForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Usability Study Portal | MBOX Viewer Benchmarks",
  description: "Participant Likert evaluation and workflow assessment study portal for MBOX Viewer.",
};

export default function UsabilityPage() {
  return <UsabilityEvaluationForm />;
}
