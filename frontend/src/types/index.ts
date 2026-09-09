// ========== Auth ==========
export interface User {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'MANAGER' | 'SALES_REP'
  isActive: boolean
  avatar?: string
  phone?: string
  createdAt: string
  updatedAt: string
}

// ========== Customer ==========
export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'CHURNED'

export interface Customer {
  id: string
  name: string
  company?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  country?: string
  industry?: string
  status: CustomerStatus
  assignedUserId?: string
  assignedUser?: Pick<User, 'id' | 'name' | 'email'>
  _count?: { contacts: number; deals: number }
  contacts?: Contact[]
  deals?: Deal[]
  tasks?: Task[]
  notes?: Note[]
  activities?: Activity[]
  createdAt: string
  updatedAt: string
}

// ========== Contact ==========
export interface Contact {
  id: string
  firstName: string
  lastName: string
  jobTitle?: string
  email?: string
  phone?: string
  notes?: string
  customerId: string
  customer?: Pick<Customer, 'id' | 'name' | 'company'>
  createdAt: string
  updatedAt: string
}

// ========== Lead ==========
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'CONVERTED' | 'LOST'
export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH'
export type LeadSource = 'WEBSITE' | 'REFERRAL' | 'SOCIAL_MEDIA' | 'EMAIL_CAMPAIGN' | 'COLD_CALL' | 'TRADE_SHOW' | 'PARTNER' | 'OTHER'

export interface Lead {
  id: string
  name: string
  company?: string
  email?: string
  phone?: string
  source: LeadSource
  status: LeadStatus
  priority: LeadPriority
  estimatedValue?: number
  notes?: string
  assignedUserId?: string
  assignedUser?: Pick<User, 'id' | 'name' | 'email'>
  convertedAt?: string
  convertedToCustomerId?: string
  tasks?: Task[]
  notes_rel?: Note[]
  activities?: Activity[]
  createdAt: string
  updatedAt: string
}

// ========== Deal ==========
export type DealStage = 'NEW' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST'

export interface Deal {
  id: string
  name: string
  customerId?: string
  customer?: Pick<Customer, 'id' | 'name' | 'company'>
  value: number
  stage: DealStage
  probability: number
  expectedCloseDate?: string
  description?: string
  assignedUserId?: string
  assignedUser?: Pick<User, 'id' | 'name' | 'email'>
  tasks?: Task[]
  notes?: Note[]
  activities?: Activity[]
  createdAt: string
  updatedAt: string
}

// ========== Task ==========
export type TaskType = 'TASK' | 'CALL' | 'MEETING' | 'EMAIL' | 'FOLLOW_UP'
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Task {
  id: string
  title: string
  description?: string
  type: TaskType
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  relatedCustomerId?: string
  relatedCustomer?: Pick<Customer, 'id' | 'name'>
  relatedLeadId?: string
  relatedLead?: Pick<Lead, 'id' | 'name'>
  relatedDealId?: string
  relatedDeal?: Pick<Deal, 'id' | 'name'>
  assignedUserId?: string
  assignedUser?: Pick<User, 'id' | 'name'>
  createdAt: string
  updatedAt: string
}

// ========== Note ==========
export interface Note {
  id: string
  content: string
  authorId: string
  author?: Pick<User, 'id' | 'name' | 'avatar'>
  customerId?: string
  leadId?: string
  dealId?: string
  createdAt: string
  updatedAt: string
}

// ========== Activity ==========
export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE' | 'TASK' | 'STATUS_CHANGE' | 'LEAD_CONVERTED' | 'DEAL_WON' | 'DEAL_LOST'

export interface Activity {
  id: string
  type: ActivityType
  title: string
  description?: string
  userId: string
  user?: Pick<User, 'id' | 'name' | 'avatar'>
  relatedCustomerId?: string
  relatedCustomer?: Pick<Customer, 'id' | 'name'>
  relatedLeadId?: string
  relatedLead?: Pick<Lead, 'id' | 'name'>
  relatedDealId?: string
  relatedDeal?: Pick<Deal, 'id' | 'name'>
  createdAt: string
  updatedAt: string
}

// ========== Notification ==========
export type NotificationType = 'LEAD_ASSIGNED' | 'DEAL_ASSIGNED' | 'TASK_DUE' | 'MEETING_APPROACHING' | 'DEAL_STAGE_CHANGED' | 'LEAD_CONVERTED' | 'GENERAL'

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: NotificationType
  isRead: boolean
  link?: string
  createdAt: string
  updatedAt: string
}

// ========== API ==========
export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

// ========== Dashboard ==========
export interface DashboardStats {
  totalCustomers: number
  newCustomersThisMonth: number
  customerGrowth: number
  totalLeads: number
  newLeadsThisMonth: number
  activeDeals: number
  wonDeals: number
  lostDeals: number
  totalPipelineValue: number
  monthlyRevenue: number
  leadConversionRate: number
  totalContacts: number
  pendingTasks: number
  overdueTasks: number
}

export interface DashboardData {
  stats: DashboardStats
  recentActivities: Activity[]
  upcomingTasks: Task[]
  recentLeads: Lead[]
  recentDeals: Deal[]
}
