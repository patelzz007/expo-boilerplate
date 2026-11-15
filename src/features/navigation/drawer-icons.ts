// The glyphs mobile-drawer-items.json may name, by their Lucide names (the web menus' `icon`
// convention): the JSON stays plain text, and a name the app does not bundle fails when the menu loads.

import BellIcon from "lucide-react-native/icons/bell";
import BlocksIcon from "lucide-react-native/icons/blocks";
import ChartColumnIcon from "lucide-react-native/icons/chart-column";
import FileTextIcon from "lucide-react-native/icons/file-text";
import HouseIcon from "lucide-react-native/icons/house";
import LockKeyholeIcon from "lucide-react-native/icons/lock-keyhole";
import PaletteIcon from "lucide-react-native/icons/palette";
import ScanQrCodeIcon from "lucide-react-native/icons/scan-qr-code";
import SearchIcon from "lucide-react-native/icons/search";
import SettingsIcon from "lucide-react-native/icons/settings";
import ShieldCheckIcon from "lucide-react-native/icons/shield-check";
import SmartphoneIcon from "lucide-react-native/icons/smartphone";
import UserIcon from "lucide-react-native/icons/user";
import { z } from "zod";

import type { LucideIcon } from "@/ui/components/icon";

export const DrawerIconNameSchema = z.enum([
  "Bell",
  "Blocks",
  "ChartColumn",
  "FileText",
  "House",
  "LockKeyhole",
  "Palette",
  "ScanQrCode",
  "Search",
  "Settings",
  "ShieldCheck",
  "Smartphone",
  "User",
]);

export type DrawerIconName = z.output<typeof DrawerIconNameSchema>;

export const DRAWER_ICONS: Readonly<Record<DrawerIconName, LucideIcon>> = {
  Bell: BellIcon,
  Blocks: BlocksIcon,
  ChartColumn: ChartColumnIcon,
  FileText: FileTextIcon,
  House: HouseIcon,
  LockKeyhole: LockKeyholeIcon,
  Palette: PaletteIcon,
  ScanQrCode: ScanQrCodeIcon,
  Search: SearchIcon,
  Settings: SettingsIcon,
  ShieldCheck: ShieldCheckIcon,
  Smartphone: SmartphoneIcon,
  User: UserIcon,
};
