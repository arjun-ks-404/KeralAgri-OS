export interface MayaResponse {
  crop_identified: string;
  status: 'Healthy' | 'Warning' | 'Critical';
  diagnosis: string;
  recommended_action: string;
  market_price_estimate: string;
  location_context: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  data?: MayaResponse;
}
