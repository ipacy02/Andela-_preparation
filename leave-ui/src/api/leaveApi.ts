export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
export type LeaveType = 'Annual' | 'Sick' | 'Maternity' | 'Paternity' | 'Unpaid' | 'Other'

export type LeaveRequest = {
  id: string
  staffName: string
  type: LeaveType
  startDate: string
  endDate: string
  days: number
  reason: string
  status: LeaveStatus
  createdAt: string
  updatedAt: string
  approverName?: string
  decisionNote?: string
}

const STORAGE_KEY = 'leaveUi:requests'

function readAll(): LeaveRequest[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as LeaveRequest[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeAll(requests: LeaveRequest[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
}

function generateId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return (crypto as any).randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function createLeaveRequest(input: Omit<LeaveRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'days'> & { days?: number }): LeaveRequest {
  const nowIso = new Date().toISOString()
  const days = input.days ?? computeInclusiveDays(input.startDate, input.endDate)
  const newReq: LeaveRequest = {
    id: generateId(),
    staffName: input.staffName.trim(),
    type: input.type,
    startDate: input.startDate,
    endDate: input.endDate,
    days,
    reason: input.reason,
    status: 'PENDING',
    createdAt: nowIso,
    updatedAt: nowIso,
  }
  const all = readAll()
  all.unshift(newReq)
  writeAll(all)
  return newReq
}

export function listMyRequests(staffName: string): LeaveRequest[] {
  const all = readAll()
  return all.filter(r => r.staffName.toLowerCase() === staffName.trim().toLowerCase())
}

export function listAllRequests(): LeaveRequest[] {
  return readAll()
}

export function listPendingRequests(): LeaveRequest[] {
  return readAll().filter(r => r.status === 'PENDING')
}

export function cancelRequest(id: string): LeaveRequest | undefined {
  const all = readAll()
  const idx = all.findIndex(r => r.id === id)
  if (idx === -1) return undefined
  if (all[idx].status !== 'PENDING') return all[idx]
  all[idx] = { ...all[idx], status: 'CANCELLED', updatedAt: new Date().toISOString() }
  writeAll(all)
  return all[idx]
}

export function approveRequest(id: string, approverName: string, decisionNote?: string): LeaveRequest | undefined {
  const all = readAll()
  const idx = all.findIndex(r => r.id === id)
  if (idx === -1) return undefined
  if (all[idx].status !== 'PENDING') return all[idx]
  all[idx] = {
    ...all[idx],
    status: 'APPROVED',
    approverName,
    decisionNote,
    updatedAt: new Date().toISOString(),
  }
  writeAll(all)
  return all[idx]
}

export function rejectRequest(id: string, approverName: string, decisionNote?: string): LeaveRequest | undefined {
  const all = readAll()
  const idx = all.findIndex(r => r.id === id)
  if (idx === -1) return undefined
  if (all[idx].status !== 'PENDING') return all[idx]
  all[idx] = {
    ...all[idx],
    status: 'REJECTED',
    approverName,
    decisionNote,
    updatedAt: new Date().toISOString(),
  }
  writeAll(all)
  return all[idx]
}

export function computeInclusiveDays(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const ms = end.getTime() - start.getTime()
  if (isNaN(ms)) return 0
  const days = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1
  return days < 0 ? 0 : days
}