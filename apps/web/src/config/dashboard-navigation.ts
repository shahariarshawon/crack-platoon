import type { UserRole } from '@/types/auth';
import {
  AlertCircle,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  FileSpreadsheet,
  Flame,
  Home,
  Layers,
  LayoutDashboard,
  MapPin,
  QrCode,
  Scan,
  Shield,
  Truck,
  UserCheck,
  Users,
  Warehouse,
} from 'lucide-react';
import type { ComponentType } from 'react';

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  description?: string;
}

export const DASHBOARD_NAVIGATION: Record<UserRole, NavItem[]> = {
  HOUSE_OWNER: [
    { label: 'Overview', href: '/dashboard/house-owner', icon: LayoutDashboard, description: 'Citizen summary & status' },
    { label: 'My Pickups', href: '/dashboard/house-owner/pickups', icon: Clock, description: 'Scheduled waste collections' },
    { label: 'Waste Scanner', href: '/dashboard/house-owner/waste-scanner', icon: Scan, description: 'AI waste category helper' },
    { label: 'Rewards', href: '/dashboard/house-owner/rewards', icon: Award, description: 'Points & streak status' },
    { label: 'Complaints', href: '/dashboard/house-owner/complaints', icon: AlertCircle, description: 'Issue reporting & tracking' },
    { label: 'Pickup History', href: '/dashboard/house-owner/history', icon: FileSpreadsheet, description: 'Past collection records' },
  ],
  VAN_DRIVER: [
    { label: 'Overview', href: '/dashboard/van-driver', icon: LayoutDashboard, description: 'Pedal van driver portal' },
    { label: 'Pending Requests', href: '/dashboard/van-driver/requests', icon: Home, description: 'Assigned house requests' },
    { label: 'Suggested Route', href: '/dashboard/van-driver/route', icon: Compass, description: 'Optimized collection route' },
    { label: 'QR Scanner', href: '/dashboard/van-driver/qr-scanner', icon: QrCode, description: 'Door verification scanner' },
    { label: 'Current Load', href: '/dashboard/van-driver/load', icon: Layers, description: 'Van weight & capacity' },
    { label: 'Trips', href: '/dashboard/van-driver/trips', icon: CheckCircle2, description: 'Daily 2-trip limit tracker' },
  ],
  STS_MANAGER: [
    { label: 'Overview', href: '/dashboard/sts-manager', icon: LayoutDashboard, description: 'STS hub operational summary' },
    { label: 'STS Capacity', href: '/dashboard/sts-manager/capacity', icon: Warehouse, description: 'Storage fullness & metrics' },
    { label: 'Incoming Vans', href: '/dashboard/sts-manager/incoming-vans', icon: Home, description: 'Vans arriving from houses' },
    { label: 'Waste Verification', href: '/dashboard/sts-manager/waste-verification', icon: CheckCircle2, description: 'Discrepancy & weight logs' },
    { label: 'Truck Requests', href: '/dashboard/sts-manager/truck-requests', icon: Truck, description: 'Request motorized haulage' },
    { label: 'Complaints', href: '/dashboard/sts-manager/complaints', icon: AlertCircle, description: 'STS area grievances' },
  ],
  LANDFILL_MANAGER: [
    { label: 'Overview', href: '/dashboard/landfill-manager', icon: LayoutDashboard, description: 'Central landfill hub' },
    { label: 'STS Requests', href: '/dashboard/landfill-manager/sts-requests', icon: Warehouse, description: 'Incoming haulage requests' },
    { label: 'Truck List', href: '/dashboard/landfill-manager/trucks', icon: Truck, description: 'Fleet status & fuel logs' },
    { label: 'Recommendations', href: '/dashboard/landfill-manager/recommendations', icon: Shield, description: 'Smart dispatch scoring' },
    { label: 'Dispatch', href: '/dashboard/landfill-manager/dispatch', icon: Compass, description: 'Manual truck dispatch' },
    { label: 'Receiving', href: '/dashboard/landfill-manager/receiving', icon: CheckCircle2, description: 'Waste entry & weight logs' },
  ],
  AREA_HEAD: [
    { label: 'Overview', href: '/dashboard/area-head', icon: LayoutDashboard, description: 'Ward supervisor summary' },
    { label: 'Van Performance', href: '/dashboard/area-head/van-performance', icon: Flame, description: 'Pedal van operational metrics' },
    { label: 'Complaints', href: '/dashboard/area-head/complaints', icon: AlertCircle, description: 'Ward complaint resolution' },
    { label: 'Rewards', href: '/dashboard/area-head/rewards', icon: Award, description: 'Citizen reward oversight' },
  ],
  MAYOR: [
    { label: 'City Overview', href: '/dashboard/mayor', icon: LayoutDashboard, description: 'DNCC high-level executive' },
    { label: 'Live Map', href: '/dashboard/mayor/live-map', icon: MapPin, description: 'City-wide STS & fleet map' },
    { label: 'Analytics', href: '/dashboard/mayor/analytics', icon: BarChart3, description: 'Environmental & waste metrics' },
    { label: 'User Management', href: '/dashboard/mayor/users', icon: Users, description: 'System accounts & staff' },
    { label: 'Reward Administration', href: '/dashboard/mayor/rewards', icon: UserCheck, description: 'Points & anti-fraud policy' },
    { label: 'Complaint Administration', href: '/dashboard/mayor/complaints', icon: AlertCircle, description: 'City complaint resolution' },
  ],
  TRUCK_DRIVER: [
    { label: 'Overview', href: '/dashboard/landfill-manager', icon: LayoutDashboard, description: 'Heavy truck driver portal' },
    { label: 'Dispatch Trips', href: '/dashboard/landfill-manager/receiving', icon: Truck, description: 'Motorized haulage trips' },
  ],
};
