import {
  Baby, Bus, Car, Circle, Coffee, Dumbbell, Film, Fuel, Gift, GraduationCap, HeartPulse, House,
  PawPrint, Plane, ReceiptText, Shirt, ShoppingBag, ShoppingCart, Smartphone, Utensils,
  type LucideIcon,
} from "lucide-react";
import type { IconKey } from "../icons";

const ICONS: Record<IconKey, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  "shopping-cart": ShoppingCart,
  "shopping-bag": ShoppingBag,
  bus: Bus,
  car: Car,
  fuel: Fuel,
  house: House,
  receipt: ReceiptText,
  "heart-pulse": HeartPulse,
  shirt: Shirt,
  film: Film,
  gift: Gift,
  plane: Plane,
  "graduation-cap": GraduationCap,
  dumbbell: Dumbbell,
  smartphone: Smartphone,
  "paw-print": PawPrint,
  baby: Baby,
  circle: Circle,
};

/** Size comes from the parent component (Button, Toggle, ItemMedia set svg size). */
export function CategoryIcon({ icon }: { icon: IconKey }) {
  const Icon = ICONS[icon];
  return <Icon aria-hidden strokeWidth={1.75} />;
}
