"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useApp } from "@/contexts/app-context"
import { getTranslation } from "@/lib/i18n"
import { db } from "@/lib/firebase"
import { collection, query, where, onSnapshot, addDoc } from "firebase/firestore"
import type { Student, PaymentRecord } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DollarSign, Plus, TrendingUp } from "lucide-react"
import { format } from "date-fns"

interface PaymentsTabProps {
  groupId: string
  students: Student[]
}

export default function PaymentsTab({ groupId, students }: PaymentsTabProps) {
  const { language } = useApp()
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [isAddPaymentDialogOpen, setIsAddPaymentDialogOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<string>("")
  const [paymentAmount, setPaymentAmount] = useState<string>("")
  const [selectedMonth, setSelectedMonth] = useState<string>(format(new Date(), "yyyy-MM"))
  const [adding, setAdding] = useState(false)

  const t = (key: string) => getTranslation(language, key)

  useEffect(() => {
    if (!groupId) return

    const q = query(collection(db, "payments"), where("groupId", "==", groupId))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const paymentsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as PaymentRecord[]
      setPayments(paymentsData)
    })

    return () => unsubscribe()
  }, [groupId])

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStudent || !paymentAmount || Number.parseFloat(paymentAmount) <= 0) return

    setAdding(true)
    try {
      await addDoc(collection(db, "payments"), {
        studentId: selectedStudent,
        groupId,
        amount: Number.parseFloat(paymentAmount),
        date: new Date().toISOString(),
        month: selectedMonth,
      })
      setSelectedStudent("")
      setPaymentAmount("")
      setIsAddPaymentDialogOpen(false)
    } catch (error) {
      console.error("Error adding payment:", error)
    } finally {
      setAdding(false)
    }
  }

  const getStudentPayments = (studentId: string) => {
    return payments.filter((p) => p.studentId === studentId)
  }

  const getStudentTotal = (studentId: string) => {
    return getStudentPayments(studentId).reduce((sum, p) => sum + p.amount, 0)
  }

  const getMonthlyTotal = (month: string) => {
    return payments.filter((p) => p.month === month).reduce((sum, p) => sum + p.amount, 0)
  }

  const getAllMonths = () => {
    const months = new Set(payments.map((p) => p.month))
    return Array.from(months).sort().reverse()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(language === "ru" ? "ru-RU" : language === "uz" ? "uz-UZ" : "en-US", {
      style: "currency",
      currency: "UZS",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  if (students.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center py-12 text-center">
          <DollarSign className="mb-4 h-16 w-16 text-muted-foreground" />
          <CardTitle className="mb-2 text-xl">
            {language === "ru" && "Нет студентов"}
            {language === "uz" && "O'quvchilar yo'q"}
            {language === "en" && "No students"}
          </CardTitle>
          <CardDescription>
            {language === "ru" && "Добавьте студентов, чтобы отслеживать оплату"}
            {language === "uz" && "To'lovlarni kuzatish uchun o'quvchilarni qo'shing"}
            {language === "en" && "Add students to track payments"}
          </CardDescription>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Add Payment Button */}
      <div className="flex justify-end">
        <Dialog open={isAddPaymentDialogOpen} onOpenChange={setIsAddPaymentDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-5 w-5" />
              {language === "ru" && "Добавить оплату"}
              {language === "uz" && "To'lov qo'shish"}
              {language === "en" && "Add Payment"}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {language === "ru" && "Добавить оплату"}
                {language === "uz" && "To'lov qo'shish"}
                {language === "en" && "Add Payment"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddPayment} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student">
                  {language === "ru" && "Студент"}
                  {language === "uz" && "O'quvchi"}
                  {language === "en" && "Student"}
                </Label>
                <Select value={selectedStudent} onValueChange={setSelectedStudent} required>
                  <SelectTrigger id="student">
                    <SelectValue
                      placeholder={
                        language === "ru"
                          ? "Выберите студента"
                          : language === "uz"
                            ? "O'quvchini tanlang"
                            : "Select student"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">{t("paymentAmount")}</Label>
                <Input
                  id="amount"
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="100000"
                  min="0"
                  step="1000"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="month">
                  {language === "ru" && "Месяц"}
                  {language === "uz" && "Oy"}
                  {language === "en" && "Month"}
                </Label>
                <Input
                  id="month"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddPaymentDialogOpen(false)}
                  className="flex-1"
                >
                  {t("cancel")}
                </Button>
                <Button type="submit" disabled={adding} className="flex-1">
                  {adding ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      {t("save")}
                    </span>
                  ) : (
                    t("save")
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Monthly Summary */}
      {getAllMonths().length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              {t("monthlyTotal")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getAllMonths().map((month) => {
                const total = getMonthlyTotal(month)
                const date = new Date(month + "-01")
                const monthName = date.toLocaleDateString(
                  language === "ru" ? "ru-RU" : language === "uz" ? "uz-UZ" : "en-US",
                  {
                    year: "numeric",
                    month: "long",
                  },
                )

                return (
                  <div key={month} className="flex items-center justify-between rounded-lg border p-4">
                    <span className="font-medium">{monthName}</span>
                    <span className="text-lg font-semibold text-primary">{formatCurrency(total)}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Student Payments */}
      <div className="space-y-4">
        {students.map((student) => {
          const studentPayments = getStudentPayments(student.id)
          const total = getStudentTotal(student.id)

          return (
            <Card key={student.id}>
              <CardHeader>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-balance">{student.fullName}</CardTitle>
                    <CardDescription>
                      {t("totalPaid")}: <span className="font-semibold text-primary">{formatCurrency(total)}</span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              {studentPayments.length > 0 && (
                <CardContent>
                  <div className="space-y-2">
                    {studentPayments
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((payment) => {
                        const paymentDate = new Date(payment.date)
                        const monthName = new Date(payment.month + "-01").toLocaleDateString(
                          language === "ru" ? "ru-RU" : language === "uz" ? "uz-UZ" : "en-US",
                          {
                            year: "numeric",
                            month: "long",
                          },
                        )

                        return (
                          <div
                            key={payment.id}
                            className="flex items-center justify-between rounded-md border bg-muted/50 p-3 text-sm"
                          >
                            <div>
                              <p className="font-medium">{monthName}</p>
                              <p className="text-xs text-muted-foreground">
                                {paymentDate.toLocaleDateString(
                                  language === "ru" ? "ru-RU" : language === "uz" ? "uz-UZ" : "en-US",
                                )}
                              </p>
                            </div>
                            <span className="font-semibold">{formatCurrency(payment.amount)}</span>
                          </div>
                        )
                      })}
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
