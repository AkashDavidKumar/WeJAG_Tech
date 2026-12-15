import {
  Code2,
  Cpu,
  Globe,
  GraduationCap,
  Layers,
  Network,
  Server,
  ShieldCheck,
  Smartphone,
  TabletSmartphone,
} from 'lucide-react';

const ICON_MAP = {
  Globe,
  Code2,
  Smartphone,
  TabletSmartphone,
  Network,
  Server,
  GraduationCap,
  Cpu,
  Layers,
  ShieldCheck,
};

export default function DynamicIcon({ name, className = 'h-6 w-6' }) {
  const IconComponent = ICON_MAP[name] || Layers;
  return <IconComponent className={className} aria-hidden="true" />;
}
