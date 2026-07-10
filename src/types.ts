export interface AgendaItem {
  time: string;
  title: string;
}

export interface FAQItem {
  q: string;
  a: string;
}

export interface EventModel {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: "online" | "offline" | "hybrid";
  tag: string;
  featured: boolean;
  price: number;
  capacity: number;
  registeredCount: number;
  organizer: string;
  organizerId: string;
  agenda?: AgendaItem[];
  faqs?: FAQItem[];
}

export interface RegistrationModel {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  status: "verified" | "pending" | "failed";
  paymentId: string;
  txnRef: string;
  amount: number;
  currency: string;
  checkedIn: boolean;
  checkInTime: string | null;
  answers?: Record<string, string>;
  createdAt: string;
}

export interface CommunityModel {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  isJoined: boolean;
  announcements?: {
    id: string;
    title: string;
    content: string;
    date: string;
  }[];
}

export interface PaymentTransactionModel {
  id: string;
  eventId: string;
  ticketId: string;
  name: string;
  email: string;
  amount: number;
  currency: string;
  reference: string;
  status: "success" | "pending" | "failed";
  chapaTxId: string;
  verifiedAt: string;
}

export interface AnalyticsModel {
  totalEvents: number;
  totalRevenue: number;
  totalRegistrations: number;
  totalCheckedIn: number;
  transactions: PaymentTransactionModel[];
}
