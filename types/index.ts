// Type definitions for the application
export interface Group {
  id: string
  name: string
  teacherId: string
  createdAt: Date
}

export interface Student {
  id: string
  groupId: string
  fullName: string
  birthYear: number
  phoneNumber: string
  createdAt: Date
}

export interface AttendanceRecord {
  id: string
  studentId: string
  groupId: string
  date: string
  status: "present" | "absent" | "noLesson" | "excused"
}

export interface PaymentRecord {
  id: string
  studentId: string
  groupId: string
  amount: number
  date: string
  month: string
}
