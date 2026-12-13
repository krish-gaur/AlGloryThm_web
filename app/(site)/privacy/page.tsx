import type { Metadata } from "next";
import { LegalPage, legalMetadata } from "@/components/site/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata("privacy", "Privacy Policy");
}

export default function PrivacyPage() {
  return <LegalPage slug="privacy" fallbackTitle="Privacy Policy" />;
}
