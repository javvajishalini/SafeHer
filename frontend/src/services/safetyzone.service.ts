import api from './api';

export type SafetyZoneType =
  | 'SAFE_BUSINESS'
  | 'POLICE_POST'
  | 'INSTITUTIONAL_SECURITY'
  | 'CAUTION_CORRIDOR'
  | 'HIGH_RISK';

export interface SafetyZone {
  id: number;
  name: string;
  zoneType: SafetyZoneType | string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  city?: string;
  address?: string;
  contactPhone?: string;
  operatingHours?: string;
  verified: boolean;
  description?: string;
}

export interface SafetyZoneProximityItem extends SafetyZone {
  distanceMeters: number;
  insideZone: boolean;
}

export interface SafetyZoneCheckResult {
  latitude: number;
  longitude: number;
  alertLevel: 'NORMAL' | 'SAFE_HAVEN' | 'CAUTION';
  insideZones: SafetyZoneProximityItem[];
  cautionAlerts: SafetyZoneProximityItem[];
  nearbySafeHavens: SafetyZoneProximityItem[];
}

export interface RouteSafetyScoreResult {
  safetyScore: number;
  rating: 'SAFE' | 'MODERATE' | 'CAUTION';
  routeDistanceKm: number;
  safeHavensCount: number;
  cautionZonesCount: number;
  corridorZones: Array<{
    id: number;
    name: string;
    zoneType: string;
    distanceMeters: number;
    address?: string;
    contactPhone?: string;
  }>;
  recommendation: string;
}

export const safetyZoneService = {
  listZones: async (type?: string): Promise<SafetyZone[]> => {
    const params = type && type !== 'ALL' ? { type } : undefined;
    const res = await api.get<SafetyZone[]>('/safety-zones', { params });
    return res.data;
  },

  createZone: async (zone: Partial<SafetyZone>): Promise<SafetyZone> => {
    const res = await api.post<SafetyZone>('/safety-zones', zone);
    return res.data;
  },

  checkProximity: async (lat: number, lng: number): Promise<SafetyZoneCheckResult> => {
    const res = await api.get<SafetyZoneCheckResult>('/safety-zones/check', {
      params: { lat, lng }
    });
    return res.data;
  },

  scoreRoute: async (
    startLat: number,
    startLng: number,
    destLat: number,
    destLng: number
  ): Promise<RouteSafetyScoreResult> => {
    const res = await api.get<RouteSafetyScoreResult>('/safety-zones/route-score', {
      params: { startLat, startLng, destLat, destLng }
    });
    return res.data;
  }
};

