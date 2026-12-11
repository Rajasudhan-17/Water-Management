import { LucideIcon } from 'lucide-react';

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger';
  description?: string;
}

export interface CampusBlock {
  id: string;
  name: string;
  code: string;
  tanksCount: number;
  pumpsCount: number;
  status: 'operational' | 'standby' | 'alert' | 'uncalibrated';
}

export interface InstitutionProfile {
  id: string;
  name: string;
  subTitle: string;
  campusName: string;
}
