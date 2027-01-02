import { previewResponse, type PreviewRequest } from '@/domain/contracts';
import { request, endpoints } from './http';

// The preview endpoint receives no traveler identity or payment information.
export function previewBooking(body: PreviewRequest) {
  return request(endpoints.preview, previewResponse, { method: 'POST', body });
}
