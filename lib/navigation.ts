import { BellRing, Bot, ChefHat, House, PackageOpen, PlusCircle } from 'lucide-react';

export const navItems = [
  { href: '/', label: 'Home', icon: House },
  { href: '/inventory', label: 'Kho', icon: PackageOpen },
  { href: '/add', label: 'Thêm', icon: PlusCircle },
  { href: '/alerts', label: 'Cảnh báo', icon: BellRing },
  { href: '/recipes', label: 'Món', icon: ChefHat },
  { href: '/ai', label: 'AI', icon: Bot },
] as const;
