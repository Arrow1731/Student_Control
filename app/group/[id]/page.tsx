"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useApp } from "@/contexts/app-context"
import { getTranslation } from "@/lib/i18n"
import { db } from "@/lib/firebase"
import { doc, getDoc, collection, query, where, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore"
import type { Group, Student } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Calendar, DollarSign, LogOut, Moon, Plus, Sun, UserPlus, Users } from "lucide-react"
import AttendanceTab from "@/components/attendance-tab"
import PaymentsTab from "@/components/payments-tab"

export default function GroupPage() {
  const { user, loading, language, setLanguage, theme, setTheme, logout } = useApp()
  const router = useRouter()
  const params = useParams()
  const groupId = params.id as string

  const [group, setGroup] = useState<Group | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [isAddStudentDialogOpen, setIsAddStudentDialogOpen] = useState(false)
  const [newStudent, setNewStudent] = useState({
    fullName: "",
    birthYear: new Date().getFullYear(),
    phoneNumber: "",
  })
  const [adding, setAdding] = useState(false)

  const t = (key: string) => getTranslation(language, key)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!groupId) return

    const fetchGroup = async () => {
      const groupDoc = await getDoc(doc(db, "groups", groupId))
      if (groupDoc.exists()) {
        setGroup({
          id: groupDoc.id,
          ...groupDoc.data(),
          createdAt: groupDoc.data().createdAt?.toDate() || new Date(),
        } as Group)
      }
    }

    fetchGroup()
  }, [groupId])

  useEffect(() => {
    if (!groupId) return

    const q = query(collection(db, "students"), where("groupId", "==", groupId))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const studentsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Student[]
      setStudents(studentsData)
    })

    return () => unsubscribe()
  }, [groupId])

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !newStudent.fullName.trim()) return

    setAdding(true)
    try {
      await addDoc(collection(db, "students"), {
        groupId,
        fullName: newStudent.fullName.trim(),
        birthYear: newStudent.birthYear,
        phoneNumber: newStudent.phoneNumber.trim(),
        createdAt: serverTimestamp(),
      })
      setNewStudent({
        fullName: "",
        birthYear: new Date().getFullYear(),
        phoneNumber: "",
      })
      setIsAddStudentDialogOpen(false)
    } catch (error) {
      console.error("Error adding student:", error)
    } finally {
      setAdding(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  if (loading || !user || !group) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Users className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground md:text-2xl">{group.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {students.length} {t("students").toLowerCase()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Select value={language} onValueChange={(value) => setLanguage(value as any)}>
                <SelectTrigger className="w-24 md:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ru">Русский</SelectItem>
                  <SelectItem value="uz">O'zbek</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="shrink-0"
              >
                {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </Button>

              <Button variant="outline" size="icon" onClick={handleLogout} className="shrink-0 bg-transparent">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="students" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="students" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">{t("students")}</span>
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">{t("attendance")}</span>
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">{t("payments")}</span>
            </TabsTrigger>
          </TabsList>

          {/* Students Tab */}
          <TabsContent value="students" className="mt-6">
            <div className="mb-4 flex justify-end">
              <Dialog open={isAddStudentDialogOpen} onOpenChange={setIsAddStudentDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-5 w-5" />
                    {t("addStudent")}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t("addStudent")}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddStudent} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">{t("fullName")}</Label>
                      <Input
                        id="fullName"
                        value={newStudent.fullName}
                        onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                        placeholder={t("fullName")}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birthYear">{t("birthYear")}</Label>
                      <Input
                        id="birthYear"
                        type="number"
                        value={newStudent.birthYear}
                        onChange={(e) => setNewStudent({ ...newStudent, birthYear: Number.parseInt(e.target.value) })}
                        placeholder={t("birthYear")}
                        min="1950"
                        max={new Date().getFullYear()}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">{t("phoneNumber")}</Label>
                      <Input
                        id="phoneNumber"
                        type="tel"
                        value={newStudent.phoneNumber}
                        onChange={(e) => setNewStudent({ ...newStudent, phoneNumber: e.target.value })}
                        placeholder="+998 90 123 45 67"
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddStudentDialogOpen(false)}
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

            {students.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex min-h-[300px] flex-col items-center justify-center py-12 text-center">
                  <UserPlus className="mb-4 h-16 w-16 text-muted-foreground" />
                  <CardTitle className="mb-2 text-xl">
                    {language === "ru" && "Нет студентов"}
                    {language === "uz" && "O'quvchilar yo'q"}
                    {language === "en" && "No students"}
                  </CardTitle>
                  <CardDescription className="mb-4">
                    {language === "ru" && "Добавьте первого студента в эту группу"}
                    {language === "uz" && "Ushbu guruhga birinchi o'quvchini qo'shing"}
                    {language === "en" && "Add the first student to this group"}
                  </CardDescription>
                  <Button onClick={() => setIsAddStudentDialogOpen(true)}>
                    <Plus className="mr-2 h-5 w-5" />
                    {t("addStudent")}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {students.map((student) => (
                  <Card key={student.id}>
                    <CardHeader>
                      <CardTitle className="text-balance">{student.fullName}</CardTitle>
                      <CardDescription>
                        {language === "ru" && `Год рождения: ${student.birthYear}`}
                        {language === "uz" && `Tug'ilgan yili: ${student.birthYear}`}
                        {language === "en" && `Birth Year: ${student.birthYear}`}
                      </CardDescription>
                      <CardDescription>{student.phoneNumber}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="mt-6">
            <AttendanceTab groupId={groupId} students={students} />
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="mt-6">
            <PaymentsTab groupId={groupId} students={students} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
