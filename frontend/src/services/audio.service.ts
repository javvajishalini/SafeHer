import api from './api';

export interface AudioRecordingRecord {
  id: number;
  userId: number;
  filename: string;
  durationSeconds?: number;
  fileSizeBytes?: number;
  mimeType?: string;
  sosIncidentId?: number;
  createdAt: string;
}

export const audioService = {
  listRecordings: async (): Promise<AudioRecordingRecord[]> => {
    const res = await api.get<AudioRecordingRecord[]>('/audio');
    return res.data;
  },

  uploadRecording: async (
    blob: Blob,
    durationSeconds: number,
    sosIncidentId?: number
  ): Promise<AudioRecordingRecord> => {
    const form = new FormData();
    const filename = `SafeHer-Evidence-${Date.now()}.webm`;
    form.append('file', blob, filename);
    form.append('durationSeconds', String(durationSeconds));
    if (sosIncidentId != null) {
      form.append('sosIncidentId', String(sosIncidentId));
    }
    const res = await api.post<AudioRecordingRecord>('/audio', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  fetchAudioObjectUrl: async (id: number): Promise<string> => {
    const res = await api.get(`/audio/${id}/file`, { responseType: 'blob' });
    return URL.createObjectURL(res.data);
  },

  deleteRecording: async (id: number): Promise<void> => {
    await api.delete(`/audio/${id}`);
  }
};

