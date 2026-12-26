import api from './api';

export type ResponderType = 'VERIFIED_VOLUNTEER' | 'SAFE_BUSINESS' | 'INSTITUTIONAL_SECURITY';

export interface VolunteerResponder {
  id: number;
  fullName: string;
  responderType: ResponderType | string;
  city?: string;
  area?: string;
  latitude: number;
  longitude: number;
  phoneNumber?: string;
  email?: string;
  badgeNumber?: string;
  available: boolean;
  verified: boolean;
  operatingHours?: string;
  notes?: string;
  distanceKm?: number;
}

export interface DispatchPingResponse {
  status: string;
  notificationId: number;
  responderName: string;
  responderType: string;
  phoneNumber?: string;
  dispatchedAt: string;
  message: string;
}

export interface EmergencyChecklistItem {
  id: number;
  userId: number;
  title: string;
  category: string;
  completed: boolean;
  updatedAt: string;
}

export const volunteerService = {
  listResponders: async (type?: string, lat?: number, lng?: number): Promise<VolunteerResponder[]> => {
    const params: Record<string, string | number> = {};
    if (type && type !== 'ALL') params.type = type;
    if (lat != null && lng != null) {
      params.lat = lat;
      params.lng = lng;
    }
    const res = await api.get<VolunteerResponder[]>('/volunteers', { params });
    return res.data;
  },

  registerResponder: async (payload: Partial<VolunteerResponder>): Promise<VolunteerResponder> => {
    const res = await api.post<VolunteerResponder>('/volunteers/register', payload);
    return res.data;
  },

  dispatchPing: async (
    responderId: number,
    payload?: { latitude?: number; longitude?: number; message?: string }
  ): Promise<DispatchPingResponse> => {
    const res = await api.post<DispatchPingResponse>('/volunteers/dispatch', {
      responderId,
      ...payload
    });
    return res.data;
  },

  getChecklists: async (): Promise<EmergencyChecklistItem[]> => {
    const res = await api.get<EmergencyChecklistItem[]>('/volunteers/checklists');
    return res.data;
  },

  addChecklistItem: async (title: string, category: string = 'Readiness'): Promise<EmergencyChecklistItem> => {
    const res = await api.post<EmergencyChecklistItem>('/volunteers/checklists', { title, category });
    return res.data;
  },

  toggleChecklistItem: async (id: number): Promise<EmergencyChecklistItem> => {
    const res = await api.patch<EmergencyChecklistItem>(`/volunteers/checklists/${id}/toggle`, {});
    return res.data;
  }
};

