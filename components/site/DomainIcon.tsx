import {
  BarChart3,
  Blocks,
  Bot,
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Globe,
  Layers,
  Rocket,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  BrainCircuit,
  Bot,
  ShieldCheck,
  Blocks,
  Code2,
  Cloud,
  BarChart3,
  Sparkles,
  Cpu,
  Globe,
  Rocket,
  Layers,
};

export function DomainIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
