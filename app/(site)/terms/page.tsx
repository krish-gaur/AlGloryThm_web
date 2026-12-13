import type { Metadata } from "next";
import { LegalPage, legalMetadata } from "@/components/site/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata("terms", "Terms and Conditions");
}

export default function TermsPage() {
  return <LegalPage slug="terms" fallbackTitle="Terms and Conditions" />;
}
