"use client"

import { useEffect, useState } from "react"
import { useApp } from "@/contexts/app-context"
import { getTranslation } from "@/lib/i18n"
import { db } from "@/lib/firebase"
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc } from "firebase/firestore"
import type { Student, AttendanceRecord } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Check, X, Ban, UserCheck } from "lucide-react"
import { format } from "date-fns"
import { ru, uz, enUS } from "date-fns/locale"

interface AttendanceTabProps {
  groupId: string
  students: Student[]
}

export default function AttendanceTab({ groupId, students }: AttendanceTabProps) {
  const { language } = useApp()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceRecord>>({})
  const [saving, setSaving] = useState<string | null>(null)

  const t = (key: string) => getTranslation(language, key)

  const dateLocale = language === "ru" ? ru : language === "uz" ? uz : enUS

  useEffect(() => {
    if (!groupId || students.length === 0) return

    const dateStr = format(selectedDate, "yyyy-MM-dd")
    const q = query(collection(db, "attendance"), where("groupId", "==", groupId), where("date", "==", dateStr))

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records: Record<string, AttendanceRecord> = {}
      snapshot.docs.forEach((doc) => {
        const data = doc.data() as AttendanceRecord
        records[data.studentId] = { ...data, id: doc.id }
      })
      setAttendanceRecords(records)
    })

    return () => unsubscribe()
  }, [groupId, selectedDate, students.length])

  const handleStatusChange = async (studentId: string, status: AttendanceRecord["status"]) => {
    setSaving(studentId)
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd")
      const existingRecord = attendanceRecords[studentId]

      if (existingRecord) {
        // Update existing record
        await updateDoc(doc(db, "attendance", existingRecord.id), {
          status,
        })
      } else {
        // Create new record
        await addDoc(collection(db, "attendance"), {
          studentId,
          groupId,
          date: dateStr,
          status,
        })
      }
    } catch (error) {
      console.error("Error updating attendance:", error)
    } finally {
      setSaving(null)
    }
  }

  const getStatusColor = (status: AttendanceRecord["status"]) => {
    switch (status) {
      case "present":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20"
      case "absent":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
      case "noLesson":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
      case "excused":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20"
      default:
        return ""
    }
  }

  const getStatusIcon = (status: AttendanceRecord["status"]) => {
    switch (status) {
      case "present":
        return <Check className="h-4 w-4" />
      case "absent":
        return <X className="h-4 w-4" />
      case "noLesson":
        return <Ban className="h-4 w-4" />
      case "excused":
        return <UserCheck className="h-4 w-4" />
      default:
        return null
    }
  }

  if (students.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center py-12 text-center">
          <CalendarIcon className="mb-4 h-16 w-16 text-muted-foreground" />
          <CardTitle className="mb-2 text-xl">
            {language === "ru" && "Нет студентов"}
            {language === "uz" && "O'quvchilar yo'q"}
            {language === "en" && "No students"}
          </CardTitle>
          <CardDescription>
            {language === "ru" && "Добавьте студентов, чтобы отслеживать посещаемость"}
            {language === "uz" && "Davomatni kuzatish uchun o'quvchilarni qo'shing"}
            {language === "en" && "Add students to track attendance"}
          </CardDescription>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Date Picker */}
      <Card>
        <CardHeader>
          <CardTitle>{t("date")}</CardTitle>
          <CardDescription>
            {language === "ru" && "Выберите дату для отметки посещаемости"}
            {language === "uz" && "Davomatni belgilash uchun sanani tanlang"}
            {language === "en" && "Select a date to mark attendance"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal sm:w-auto bg-transparent">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(selectedDate, "PPP", { locale: dateLocale })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={selectedDate} onSelect={(date) => date && setSelectedDate(date)} />
            </PopoverContent>
          </Popover>
        </CardContent>
      </Card>

      {/* Attendance List */}
      <div className="space-y-4">
        {students.map((student) => {
          const record = attendanceRecords[student.id]
          const currentStatus = record?.status

          return (
            <Card key={student.id}>
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-balance">{student.fullName}</CardTitle>
                    <CardDescription>{student.phoneNumber}</CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={currentStatus === "present" ? "default" : "outline"}
                      className={currentStatus === "present" ? getStatusColor("present") : ""}
                      onClick={() => handleStatusChange(student.id, "present")}
                      disabled={saving === student.id}
                    >
                      {getStatusIcon("present")}
                      <span className="ml-2">{t("present")}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={currentStatus === "absent" ? "default" : "outline"}
                      className={currentStatus === "absent" ? getStatusColor("absent") : ""}
                      onClick={() => handleStatusChange(student.id, "absent")}
                      disabled={saving === student.id}
                    >
                      {getStatusIcon("absent")}
                      <span className="ml-2">{t("absent")}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={currentStatus === "noLesson" ? "default" : "outline"}
                      className={currentStatus === "noLesson" ? getStatusColor("noLesson") : ""}
                      onClick={() => handleStatusChange(student.id, "noLesson")}
                      disabled={saving === student.id}
                    >
                      {getStatusIcon("noLesson")}
                      <span className="ml-2">{t("noLesson")}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={currentStatus === "excused" ? "default" : "outline"}
                      className={currentStatus === "excused" ? getStatusColor("excused") : ""}
                      onClick={() => handleStatusChange(student.id, "excused")}
                      disabled={saving === student.id}
                    >
                      {getStatusIcon("excused")}
                      <span className="ml-2">{t("excused")}</span>
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
