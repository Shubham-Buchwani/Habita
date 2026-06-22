// ============================================
// SocietyOS — Shared Types & DTOs
// ============================================
// These types are shared between the API and mobile app
// to ensure end-to-end type safety.

// ── User Roles ──────────────────────────────

export type UserRole =
  | 'super_admin'
  | 'committee_admin'
  | 'treasurer'
  | 'resident_owner'
  | 'resident_tenant'
  | 'security_guard'
  | 'security'
  | 'staff';

export type CommitteeRoleTitle = 'President' | 'Secretary' | 'Treasurer' | 'Member';

export type RelationshipType = 'owner' | 'tenant' | 'family_member';

// ── Complaint Types ─────────────────────────

export type ComplaintCategory =
  | 'plumbing'
  | 'electrical'
  | 'lift'
  | 'security'
  | 'housekeeping'
  | 'parking'
  | 'other';

export type ComplaintUrgency = 'low' | 'medium' | 'high' | 'critical';

export type ComplaintStatus =
  | 'submitted'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed';

// ── Payment Types ───────────────────────────

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cash' | 'cheque';

export type PaymentStatus = 'pending' | 'captured' | 'failed' | 'refunded';

export type InvoiceStatus = 'pending' | 'paid' | 'overdue' | 'waived';

export type BillingModel = 'flat_rate' | 'per_sqft' | 'per_flat_type';

// ── Notice Types ────────────────────────────

export type NoticeCategory = 'urgent' | 'general' | 'event' | 'maintenance' | 'financial';

export type AudienceType = 'all' | 'block' | 'specific_flats';

export type DeliveryChannel = 'app' | 'whatsapp' | 'push';

export type DeliveryStatus = 'sent' | 'delivered' | 'read' | 'failed';

// ── AI Types ────────────────────────────────

export type AiIntent =
  | 'faq'
  | 'complaint'
  | 'booking'
  | 'document_query'
  | 'other';

export type AiChannel = 'app' | 'whatsapp';

// ── Event Types ─────────────────────────────

export type RsvpStatus = 'going' | 'not_going' | 'maybe';

// ── Visitor Types (Phase 2) ─────────────────

export type VisitorPurpose = 'delivery' | 'guest' | 'service' | 'cab';

export type VisitorPassStatus = 'active' | 'used' | 'expired' | 'cancelled';

// ── API Response Wrappers ───────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

// ── Auth DTOs ───────────────────────────────

export interface RequestOtpDto {
  phoneNumber: string; // E.164 format
}

export interface VerifyOtpDto {
  phoneNumber: string;
  otp: string;
}

export interface SignupEmailDto {
  email: string;
  password: string;
}

export interface LoginEmailDto {
  email: string;
  password: string;
}

export interface AuthTokenPayload {
  userId: string;
  phoneNumber?: string | null;
  societyId?: string;
  role: UserRole;
  isSystemAdmin?: boolean;
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  user: {
    id: string;
    phoneNumber: string | null;
    email: string | null;
    name: string | null;
    profilePhotoUrl: string | null;
    isNewUser: boolean;
    isSystemAdmin?: boolean;
    hasLinkedFlat: boolean;
    societyId?: string | null;
    flats?: Array<{
      flatId: string;
      societyId: string;
      societyName?: string;
      flatNumber?: string;
      blockName?: string;
      role?: string;
    }>;
  };
}

// ── Onboarding DTOs ─────────────────────────

export interface LinkFlatDto {
  societyId: string;
  blockId: string;
  flatId: string;
  relationshipType: RelationshipType;
}

export interface ProfileSetupDto {
  name: string;
  profilePhoto?: string; // base64 or upload URL
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  vehicles?: VehicleDto[];
}

export interface VehicleDto {
  registrationNumber: string;
  type: 'car' | 'two_wheeler' | 'other';
  photoUrl?: string;
}

// ── Complaint DTOs ──────────────────────────

export interface CreateComplaintDto {
  category: ComplaintCategory;
  description: string;
  photoUrls?: string[];
  urgency?: ComplaintUrgency;
}

export interface UpdateComplaintStatusDto {
  status: ComplaintStatus;
  note?: string;
  assignedToVendorId?: string;
  assignedToStaffId?: string;
  eta?: string; // ISO timestamp
}

export interface RateResolutionDto {
  rating: 1 | 2 | 3 | 4 | 5;
  feedback?: string;
}

// ── Payment DTOs ────────────────────────────

export interface CreatePaymentOrderDto {
  invoiceId: string;
}

export interface PaymentOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  razorpayKeyId: string;
}

export interface RecordManualPaymentDto {
  invoiceId: string;
  amountPaid: number;
  paymentMethod: 'cash' | 'cheque';
  paidAt: string; // ISO date
  proofUrl?: string;
  notes?: string;
}

// ── Notice DTOs ─────────────────────────────

export interface CreateNoticeDto {
  title: string;
  content: string;
  category: NoticeCategory;
  audienceType: AudienceType;
  audienceFilter?: {
    blockIds?: string[];
    flatIds?: string[];
  };
  channels: DeliveryChannel[];
  requiresAck?: boolean;
  scheduledAt?: string; // ISO timestamp
}

// ── AI Chat DTOs ────────────────────────────

export interface AiChatMessageDto {
  message: string;
  sessionId?: string;
}

export interface AiChatResponse {
  reply: string;
  intent: AiIntent;
  sessionId: string;
  actions?: AiAction[];
}

export interface AiAction {
  type: 'confirm_complaint' | 'confirm_booking' | 'show_dues' | 'show_document';
  data: Record<string, unknown>;
}

// ── Home Screen ─────────────────────────────

export interface HomeScreenData {
  alerts: HomeAlert[];
  quickActions: QuickAction[];
  recentActivity: ActivityItem[];
  upcomingEvent?: {
    id: string;
    title: string;
    startTime: string;
  };
}

export interface HomeAlert {
  type: 'overdue' | 'due_soon' | 'complaint_update' | 'unread_notice' | 'upcoming_event' | 'ai_tip';
  priority: number;
  title: string;
  subtitle?: string;
  ctaLabel: string;
  ctaRoute: string;
  amount?: number;
}

export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

export interface ActivityItem {
  id: string;
  type: 'complaint' | 'payment' | 'notice';
  title: string;
  subtitle: string;
  timestamp: string;
  status?: string;
}
