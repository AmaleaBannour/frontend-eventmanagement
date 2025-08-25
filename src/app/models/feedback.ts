export interface Feedback {
  id?: number;
  name: string;
  message: string;
  contact_email?: string;
  is_read?: boolean;
  created_at?: string;
}