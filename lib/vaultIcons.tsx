import {
  FolderKey,
  User,
  Users,
  Briefcase,
  Heart,
  Star,
  Lock,
  KeyRound,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { FC } from 'react';

export const VAULT_ICON_OPTIONS = [
  'folder_special',
  'person',
  'groups',
  'work',
  'favorite',
  'star',
  'lock',
  'vpn_key',
  'shield',
  'security',
] as const;

export type VaultIconKey = typeof VAULT_ICON_OPTIONS[number];

const iconMap: Record<string, FC<LucideProps>> = {
  folder_special: FolderKey,
  person: User,
  groups: Users,
  work: Briefcase,
  favorite: Heart,
  star: Star,
  lock: Lock,
  vpn_key: KeyRound,
  shield: Shield,
  security: ShieldCheck,
};

export function VaultIcon({ name, size = 20, color }: { name: string; size?: number; color?: string }) {
  const Icon = iconMap[name] ?? FolderKey;
  return <Icon size={size} color={color} />;
}
