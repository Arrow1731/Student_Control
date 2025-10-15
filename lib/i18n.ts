// Multi-language support for Russian, Uzbek, and English
export type Language = "ru" | "uz" | "en"

export const translations = {
  ru: {
    // Auth
    login: "Вход",
    email: "Электронная почта",
    password: "Пароль",
    signIn: "Войти",
    logout: "Выйти",

    // Dashboard
    dashboard: "Панель управления",
    createGroup: "Создать группу",
    myGroups: "Мои группы",
    noGroups: "У вас пока нет групп",

    // Groups
    groupName: "Название группы",
    create: "Создать",
    cancel: "Отмена",
    students: "Студенты",
    attendance: "Посещаемость",
    payments: "Оплата",

    // Students
    addStudent: "Добавить студента",
    fullName: "Ф.И.О",
    birthYear: "Год рождения",
    phoneNumber: "Номер телефона",
    save: "Сохранить",

    // Attendance
    present: "Пришел",
    absent: "Не пришел",
    noLesson: "Урок не был",
    excused: "Ученик очищен",
    date: "Дата",

    // Payments
    paymentAmount: "Сумма оплаты",
    monthlyTotal: "Итого за месяц",
    totalPaid: "Всего оплачено",

    // Theme
    theme: "Тема",
    light: "Светлая",
    dark: "Темная",

    // Language
    language: "Язык",
  },
  uz: {
    // Auth
    login: "Kirish",
    email: "Elektron pochta",
    password: "Parol",
    signIn: "Kirish",
    logout: "Chiqish",

    // Dashboard
    dashboard: "Boshqaruv paneli",
    createGroup: "Guruh yaratish",
    myGroups: "Mening guruhlarim",
    noGroups: "Sizda hali guruhlar yo'q",

    // Groups
    groupName: "Guruh nomi",
    create: "Yaratish",
    cancel: "Bekor qilish",
    students: "O'quvchilar",
    attendance: "Davomat",
    payments: "To'lovlar",

    // Students
    addStudent: "O'quvchi qo'shish",
    fullName: "F.I.O",
    birthYear: "Tug'ilgan yili",
    phoneNumber: "Telefon raqami",
    save: "Saqlash",

    // Attendance
    present: "Keldi",
    absent: "Kelmadi",
    noLesson: "Dars bo'lmadi",
    excused: "O'quvchi tozalandi",
    date: "Sana",

    // Payments
    paymentAmount: "To'lov summasi",
    monthlyTotal: "Oylik jami",
    totalPaid: "Jami to'langan",

    // Theme
    theme: "Mavzu",
    light: "Yorug'",
    dark: "Qorong'i",

    // Language
    language: "Til",
  },
  en: {
    // Auth
    login: "Login",
    email: "Email",
    password: "Password",
    signIn: "Sign In",
    logout: "Logout",

    // Dashboard
    dashboard: "Dashboard",
    createGroup: "Create Group",
    myGroups: "My Groups",
    noGroups: "You don't have any groups yet",

    // Groups
    groupName: "Group Name",
    create: "Create",
    cancel: "Cancel",
    students: "Students",
    attendance: "Attendance",
    payments: "Payments",

    // Students
    addStudent: "Add Student",
    fullName: "Full Name",
    birthYear: "Birth Year",
    phoneNumber: "Phone Number",
    save: "Save",

    // Attendance
    present: "Present",
    absent: "Absent",
    noLesson: "No Lesson",
    excused: "Excused",
    date: "Date",

    // Payments
    paymentAmount: "Payment Amount",
    monthlyTotal: "Monthly Total",
    totalPaid: "Total Paid",

    // Theme
    theme: "Theme",
    light: "Light",
    dark: "Dark",

    // Language
    language: "Language",
  },
}

export function getTranslation(lang: Language, key: string): string {
  return translations[lang][key as keyof (typeof translations)["ru"]] || key
}
