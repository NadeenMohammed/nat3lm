export type SupportedLang = 'ar' | 'en';

export function detectLangFromPath(pathname: string): SupportedLang | null {
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en';
  if (pathname === '/ar' || pathname.startsWith('/ar/')) return 'ar';
  return null;
}

export function stripLangPrefix(pathname: string): string {
  if (pathname === '/ar' || pathname === '/en') return '/';
  if (pathname.startsWith('/ar/')) return pathname.slice(3);
  if (pathname.startsWith('/en/')) return pathname.slice(3);
  return pathname || '/';
}

export function withLangPrefix(pathname: string, lang: SupportedLang): string {
  const clean = stripLangPrefix(pathname);
  return clean === '/' ? `/${lang}` : `/${lang}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export const translations = {
  ar: {
    brandName: 'nat3lm',
    tagline: 'منظومة التعليم المصري الذكية للمرحلتين الإعدادية والثانوية',
    nav: {
      home: 'الرئيسية',
      stages: 'المراحل الدراسية',
      subjects: 'المواد الدراسية',
      teachers: 'المعلمون',
      academies: 'الأكاديميات',
      courses: 'الدورات',
      pricing: 'الباقات والأسعار',
      about: 'عن نتعلم',
      faq: 'الأسئلة الشائعة',
      contact: 'تواصل معنا',
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      dashboard: 'لوحة التحكم',
      logout: 'تسجيل الخروج',
    },
    roles: {
      STUDENT: 'طالب',
      INSTRUCTOR: 'معلم',
      PARENT: 'ولي أمر',
      TEACHING_ASSISTANT: 'مساعد معلم',
      ACADEMIC_REVIEWER: 'مراجع أكاديمي',
      SUPER_ADMIN: 'مدير المنصة العام',
      ADMIN: 'مدير النظام',
      ACADEMY_MANAGER: 'مدير أكاديمية',
      ACCOUNTANT: 'محاسب مالي',
      SUPPORT_AGENT: 'دعم فني',
      SECURITY_ADMIN: 'مسؤول الأمان',
    },
    validation: {
      required: 'هذا الحقل مطلوب',
      invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح',
      minPassword: 'كلمة المرور يجب أن لا تقل عن 8 أحرف',
      unauthorized: 'غير مصرح لك بالوصول إلى هذا المورد',
    },
    common: {
      loading: 'جاري التحميل...',
      save: 'حفظ',
      cancel: 'إلغاء',
      submit: 'إرسال',
      search: 'بحث',
      empty: 'لا توجد بيانات متاحة حالياً',
      switchRole: 'تبديل الدور',
      language: 'English',
    },
  },
  en: {
    brandName: 'nat3lm',
    tagline: 'Egypt’s Connected Educational Operating System for Preparatory & Secondary',
    nav: {
      home: 'Home',
      stages: 'Stages',
      subjects: 'Subjects',
      teachers: 'Teachers',
      academies: 'Academies',
      courses: 'Courses',
      pricing: 'Pricing',
      about: 'About nat3lm',
      faq: 'FAQs',
      contact: 'Contact Us',
      login: 'Login',
      register: 'Register',
      dashboard: 'Dashboard',
      logout: 'Logout',
    },
    roles: {
      STUDENT: 'Student',
      INSTRUCTOR: 'Teacher',
      PARENT: 'Parent / Guardian',
      TEACHING_ASSISTANT: 'Teaching Assistant',
      ACADEMIC_REVIEWER: 'Academic Reviewer',
      SUPER_ADMIN: 'Platform Super Admin',
      ADMIN: 'Administrator',
      ACADEMY_MANAGER: 'Academy Manager',
      ACCOUNTANT: 'Accountant',
      SUPPORT_AGENT: 'Customer Support',
      SECURITY_ADMIN: 'Security Administrator',
    },
    validation: {
      required: 'This field is required',
      invalidEmail: 'Please enter a valid email address',
      minPassword: 'Password must be at least 8 characters',
      unauthorized: 'You are not authorized to access this resource',
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      submit: 'Submit',
      search: 'Search',
      empty: 'No data available yet',
      switchRole: 'Switch Role',
      language: 'العربية',
    },
  },
} as const;
