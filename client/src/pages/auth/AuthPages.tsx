import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  Presentation,
  School,
  ShieldCheck,
  Sparkles,
  Terminal,
  User,
} from 'lucide-react';
import { api } from '../../lib/api';
import { getDashboardPathForRole, usePlatform } from '../../context/PlatformContext';
import { Nat3lmLogo } from '../../components/common/Nat3lmLogo';

function toErrorString(err: any, fallback: string): string {
  const raw = err?.response?.data?.error ?? err?.response?.data?.message ?? err?.message;
  if (typeof raw === 'string' && raw.trim()) return raw;
  if (raw && typeof raw === 'object') {
    if (typeof raw.message === 'string' && raw.message.trim()) return raw.message;
    if (typeof raw.code === 'string') return raw.code;
  }
  return fallback;
}

type LoginRoleKey = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

const QUICK_ROLES: Array<{
  role: LoginRoleKey;
  labelEn: string;
  labelAr: string;
  descEn: string;
  descAr: string;
  email: string;
  icon: React.ReactNode;
}> = [
  {
    role: 'STUDENT',
    labelEn: 'Student',
    labelAr: 'طالب',
    descEn: 'Learn & earn certificates',
    descAr: 'تعلّم واحصل على الشهادات',
    email: 'student@nat3lm.com',
    icon: <GraduationCap size={18} />,
  },
  {
    role: 'INSTRUCTOR',
    labelEn: 'Instructor',
    labelAr: 'مدرب',
    descEn: 'Teach & mentor learners',
    descAr: 'درّس وأرشد المتعلمين',
    email: 'instructor@nat3lm.com',
    icon: <Presentation size={18} />,
  },
  {
    role: 'ADMIN',
    labelEn: 'Admin',
    labelAr: 'إدارة',
    descEn: 'Manage platform & catalog',
    descAr: 'إدارة المنصة والمناهج',
    email: 'admin@nat3lm.com',
    icon: <ShieldCheck size={18} />,
  },
];

const AuthShowcasePanel: React.FC<{
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
}> = ({ titleEn, titleAr, subtitleEn, subtitleAr }) => {
  const { t } = usePlatform();

  return (
    <aside className="auth-showcase">
      <div className="auth-showcase-top">
        <span className="auth-showcase-badge">
          <Sparkles size={14} /> {t('Code Your Future. Create Your Success.', 'برمج مستقبلك. اصنع نجاحك.')}
        </span>

        <h2>{t(titleEn, titleAr)}</h2>
        <p>{t(subtitleEn, subtitleAr)}</p>

        <ul className="auth-showcase-list">
          <li>
            <CheckCircle2 size={17} />
            <span>{t('Interactive coding labs & real-world capstone projects', 'مختبرات برمجة تفاعلية ومشاريع عملية حقيقية')}</span>
          </li>
          <li>
            <CheckCircle2 size={17} />
            <span>{t('Full English & Arabic (RTL) bilingual learning experience', 'تجربة تعلم كاملة باللغتين العربية والإنجليزية')}</span>
          </li>
          <li>
            <CheckCircle2 size={17} />
            <span>{t('Structured career paths & publicly verifiable certificates', 'مسارات مهنية منظمة وشهادات معتمدة قابلة للتحقق')}</span>
          </li>
        </ul>
      </div>

      <div className="auth-showcase-footer">
        <div className="auth-showcase-stat">
          <Terminal size={16} />
          <div>
            <strong>8,500+</strong>
            <span>{t('Active Learners', 'متعلم نشط')}</span>
          </div>
        </div>
        <div className="auth-showcase-stat">
          <Award size={16} />
          <div>
            <strong>4.9 / 5</strong>
            <span>{t('Learner Rating', 'تقييم المتعلمين')}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

const AuthAnimatedBackground: React.FC = () => (
  <div className="nat-auth-bg-layer" aria-hidden="true">
    <div className="nat-auth-grid-overlay" />
    <div className="nat-auth-orb nat-auth-orb-navy" />
    <div className="nat-auth-orb nat-auth-orb-orange" />
    <div className="nat-auth-orb nat-auth-orb-mid" />
    <div className="nat-auth-float-shape is-1" />
    <div className="nat-auth-float-shape is-2" />
    <div className="nat-auth-float-shape is-3" />
    <div className="nat-auth-float-shape is-4" />
  </div>
);

export const LoginPage: React.FC = () => {
  const { login, t, showToast } = usePlatform();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [needsTwoFactor, setNeedsTwoFactor] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password, needsTwoFactor ? twoFactorCode : undefined);
      showToast(t('Signed in to CODLY', 'تم تسجيل الدخول إلى كودلي بنجاح'));
      const targetPath = redirectTarget && redirectTarget.startsWith('/') ? redirectTarget : getDashboardPathForRole(user?.role || 'STUDENT');
      navigate(targetPath);
    } catch (err: any) {
      if (err?.requiresTwoFactor) {
        setNeedsTwoFactor(true);
        setError(t('Enter your 6-digit Two-Factor Authentication code.', 'أدخل رمز المصادقة الثنائية المكون من 6 أرقام.'));
      } else {
        setError(
          toErrorString(
            err,
            t('Invalid email or password. Please try again.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.')
          )
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="nat-auth-canvas"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.25rem',
      }}
    >
      <AuthAnimatedBackground />
      <div
        className="card nat-auth-card"
        style={{
          maxWidth: '470px',
          padding: '2.25rem 2rem',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', marginBottom: '0.75rem' }}>
            <Nat3lmLogo />
          </div>
          <h1 style={{ margin: '0 0 0.4rem', fontSize: '1.7rem', fontWeight: 800, color: '#20243A' }}>
            {t('Welcome Back to nat3lm', 'أهلاً بعودتك إلى nat3lm')}
          </h1>
          <p style={{ margin: 0, color: '#747B91', fontSize: '0.94rem' }}>
            {t('Sign in to access your Student, Teacher, Parent, or Admin portal.', 'سجّل دخولك للوصول إلى لوحة الطالب أو المعلم أو ولي الأمر.')}
          </p>
        </div>

        {error && (
          <div className="auth-error-banner" role="alert" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" style={{ display: 'grid', gap: '1rem' }}>
          <div className="auth-field">
            <label htmlFor="login-email" style={{ fontWeight: 700, color: '#20243A' }}>
              {t('Email address', 'البريد الإلكتروني')}
            </label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@school.edu.eg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="auth-field">
            <div className="auth-label-row">
              <label htmlFor="login-password" style={{ fontWeight: 700, color: '#20243A' }}>
                {t('Password', 'كلمة المرور')}
              </label>
              <Link to="/forgot-password" className="auth-forgot-link" style={{ color: '#202B70', fontWeight: 600 }}>
                {t('Forgot password?', 'نسيت كلمة المرور؟')}
              </Link>
            </div>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="auth-eye-btn"
                aria-label={showPassword ? t('Hide password', 'إخفاء كلمة المرور') : t('Show password', 'إظهار كلمة المرور')}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {needsTwoFactor && (
            <div className="auth-field">
              <label htmlFor="login-2fa" style={{ fontWeight: 700, color: '#20243A' }}>
                {t('2FA Verification Code (6 digits)', 'رمز التحقق الثنائي (6 أرقام)')}
              </label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="login-2fa"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary auth-submit-btn"
            disabled={submitting}
            style={{
              marginTop: '0.35rem',
              height: '48px',
              borderRadius: '14px',
              fontSize: '1rem',
              fontWeight: 700,
              borderBottom: '3px solid #F7931E',
            }}
          >
            {submitting ? (
              t('Signing in...', 'جاري التحقق...')
            ) : (
              <>
                {t('Log In', 'تسجيل الدخول')} <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="auth-bottom-link" style={{ marginTop: '1.25rem', textAlign: 'center', color: '#747B91' }}>
          <span>{t("Don't have an account yet?", 'ليس لديك حساب بعد؟')}</span>{' '}
          <Link to="/register" style={{ color: '#202B70', fontWeight: 700 }}>
            {t('Create free account', 'أنشئ حساباً جديداً')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register, lang, t, showToast } = usePlatform();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'STUDENT' as 'STUDENT' | 'INSTRUCTOR',
    grade: '',
    schoolName: '',
    parentPhone: '',
    subjectName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parts = form.fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0 || form.fullName.trim().length < 2) {
      setError(t('Please enter your full name.', 'يرجى إدخال الاسم الكامل.'));
      return;
    }
    const firstName = parts[0];
    const lastName = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];

    setSubmitting(true);
    try {
      const result = await register({
        firstName,
        lastName,
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        ...(form.role === 'STUDENT'
          ? {
              stage: form.grade.includes('Preparatory') ? 'PREPARATORY' : 'SECONDARY',
              grade: form.grade,
              schoolName: form.schoolName.trim(),
              parentPhone: form.parentPhone.trim(),
            }
          : { subjectName: form.subjectName.trim(), schoolName: form.schoolName.trim() }),
      });
      if (result.pendingApproval) {
        showToast(
          t(
            'Your application is pending admin approval. You can sign in once it is approved.',
            'طلبك بانتظار موافقة الإدارة. يمكنك تسجيل الدخول بعد الموافقة عليه.'
          )
        );
        navigate('/login');
        return;
      }
      showToast(t('Welcome to nat3lm! Account created.', 'أهلاً بك في نتعلم! تم إنشاء حسابك بنجاح.'));
      navigate(redirectTarget && redirectTarget.startsWith('/') ? redirectTarget : getDashboardPathForRole(result.user.role));
    } catch (err: any) {
      setError(toErrorString(err, t('Registration failed. Please check your details.', 'فشل إنشاء الحساب. يرجى مراجعة البيانات.')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="nat-auth-canvas"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.25rem',
      }}
    >
      <AuthAnimatedBackground />
      <div
        className="card nat-auth-card"
        style={{
          maxWidth: '520px',
          padding: '2.25rem 2rem',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ margin: '0 0 0.45rem', fontSize: '1.75rem', fontWeight: 800, color: '#20243A' }}>
            {t('Create New Account', 'إنشاء حساب جديد')}
          </h1>
          <p style={{ margin: 0, color: '#747B91', fontSize: '0.95rem' }}>
            {t(
              'Join thousands of preparatory & secondary students and teachers on nat3lm',
              'انضم لآلاف طلاب الإعدادي والثانوي والمدرسين على منصة nat3lm'
            )}
          </p>
        </div>

        {/* Role Segmented Toggle */}
        <div
          role="radiogroup"
          aria-label={t('Account type', 'نوع الحساب')}
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.4rem',
            padding: '0.35rem',
            borderRadius: '14px',
            background: '#F7F8FC',
            border: '1px solid #E5E8F0',
            marginBottom: '1.5rem',
          }}
        >
          {(
            [
              {
                role: 'STUDENT',
                labelEn: 'Student (Prep / Sec)',
                labelAr: 'طالب (إعدادي / ثانوي)',
              },
              {
                role: 'INSTRUCTOR',
                labelEn: 'Apply as Teacher',
                labelAr: 'تقديم كمدرس',
              },
            ] as const
          ).map((item) => {
            const isActive = form.role === item.role;
            return (
              <button
                key={item.role}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setForm({ ...form, role: item.role })}
                style={{
                  border: 'none',
                  borderRadius: '11px',
                  padding: '0.7rem 0.75rem',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  background: isActive ? 'linear-gradient(135deg, #202B70 0%, #172554 100%)' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#20243A',
                  boxShadow: isActive ? '0 8px 18px rgba(32, 43, 112, 0.22)' : 'none',
                }}
              >
                {lang === 'ar' ? item.labelAr : item.labelEn}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="auth-error-banner" role="alert" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" style={{ display: 'grid', gap: '1rem' }}>
          {/* Full Name */}
          <div className="auth-field">
            <label htmlFor="reg-fullname" style={{ fontWeight: 700, color: '#20243A' }}>
              {t('Full Name', 'الاسم الكامل')}
            </label>
            <div className="auth-input-wrap">
              <User size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="reg-fullname"
                required
                placeholder={t('Ahmed Mohamed', 'أحمد محمد')}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
          </div>

          {/* Email */}
          <div className="auth-field">
            <label htmlFor="reg-email" style={{ fontWeight: 700, color: '#20243A' }}>
              {t('Email Address', 'البريد الإلكتروني')}
            </label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="reg-email"
                type="email"
                required
                placeholder="name@school.edu.eg"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          {/* Password */}
          <div className="auth-field">
            <label htmlFor="reg-password" style={{ fontWeight: 700, color: '#20243A' }}>
              {t('Password', 'كلمة المرور')}
            </label>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder={t('At least 8 chars with uppercase & number', '8 أحرف على الأقل مع حرف كبير ورقم')}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                className="auth-eye-btn"
                aria-label={showPassword ? t('Hide password', 'إخفاء كلمة المرور') : t('Show password', 'إظهار كلمة المرور')}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Role-Specific Fields */}
          {form.role === 'STUDENT' ? (
            <>
            <div className="auth-name-row">
              <div className="auth-field">
                <label htmlFor="reg-stage" style={{ fontWeight: 700, color: '#20243A' }}>
                  {t('Educational Stage', 'المرحلة الدراسية')}
                </label>
                <div className="auth-input-wrap">
                  <GraduationCap size={16} className="auth-input-icon" aria-hidden="true" />
                  <select
                    id="reg-stage"
                    required
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    style={{
                      width: '100%',
                      border: 'none',
                      background: 'transparent',
                      paddingInlineStart: '2.25rem',
                      paddingInlineEnd: '0.75rem',
                      height: '44px',
                      color: '#20243A',
                      fontSize: '0.92rem',
                      outline: 'none',
                    }}
                  >
                    <option value="" disabled>{t('Select your grade', 'اختر صفك الدراسي')}</option>
                    <option value="1st Preparatory">{t('1st Preparatory', 'الأول الإعدادي')}</option>
                    <option value="2nd Preparatory">{t('2nd Preparatory', 'الثاني الإعدادي')}</option>
                    <option value="3rd Preparatory">{t('3rd Preparatory', 'الثالث الإعدادي')}</option>
                    <option value="1st Secondary">{t('1st Secondary', 'الأول الثانوي')}</option>
                    <option value="2nd Secondary">{t('2nd Secondary', 'الثاني الثانوي')}</option>
                    <option value="3rd Secondary">{t('3rd Secondary', 'الثالث الثانوي')}</option>
                  </select>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="reg-student-school" style={{ fontWeight: 700, color: '#20243A' }}>
                  {t('School Name', 'اسم المدرسة')}
                </label>
                <div className="auth-input-wrap">
                  <School size={16} className="auth-input-icon" aria-hidden="true" />
                  <input
                    id="reg-student-school"
                    required
                    placeholder={t('e.g. Al-Orman School', 'مثال: مدرسة الأورمان')}
                    value={form.schoolName}
                    onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="reg-parent-phone" style={{ fontWeight: 700, color: '#20243A' }}>
                {t("Parent's Phone Number", 'رقم هاتف ولي الأمر')}
              </label>
              <div className="auth-input-wrap">
                <Phone size={16} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-parent-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  required
                  minLength={8}
                  maxLength={20}
                  placeholder="01xxxxxxxxx"
                  value={form.parentPhone}
                  onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                />
              </div>
            </div>
            </>
          ) : (
            <div className="auth-name-row">
              <div className="auth-field">
                <label htmlFor="reg-subject" style={{ fontWeight: 700, color: '#20243A' }}>
                  {t('Subject Taught', 'المادة التي تدرسها')}
                </label>
                <div className="auth-input-wrap">
                  <BookOpen size={16} className="auth-input-icon" aria-hidden="true" />
                  <input
                    id="reg-subject"
                    required
                    placeholder={t('e.g. Mathematics / Physics', 'مثال: الرياضيات / الفيزياء')}
                    value={form.subjectName}
                    onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="reg-teacher-school" style={{ fontWeight: 700, color: '#20243A' }}>
                  {t('School Name', 'اسم المدرسة التي تعمل بها')}
                </label>
                <div className="auth-input-wrap">
                  <Building2 size={16} className="auth-input-icon" aria-hidden="true" />
                  <input
                    id="reg-teacher-school"
                    required
                    placeholder={t('e.g. Nile Official School', 'مثال: مدرسة النيل الرسمية')}
                    value={form.schoolName}
                    onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary auth-submit-btn"
            disabled={submitting}
            style={{
              marginTop: '0.35rem',
              height: '48px',
              borderRadius: '14px',
              fontSize: '1rem',
              fontWeight: 700,
              borderBottom: '3px solid #F7931E',
            }}
          >
            {submitting
              ? t('Creating account...', 'جاري إنشاء الحساب...')
              : form.role === 'INSTRUCTOR'
              ? t('Submit Teacher Application', 'إرسال طلب المدرس')
              : t('Create Account', 'إنشاء الحساب')}
          </button>
        </form>

        <div className="auth-bottom-link" style={{ marginTop: '1.25rem', textAlign: 'center', color: '#747B91' }}>
          <span>{t('Already have an account?', 'لديك حساب بالفعل؟')}</span>{' '}
          <Link to="/login" style={{ color: '#202B70', fontWeight: 700 }}>
            {t('Sign in', 'سجّل الدخول')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { t, showToast } = usePlatform();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/forgot-password', { email });
    } catch {
      // gracefully show confirmation message even in offline preview
    }
    setSent(true);
    showToast(t('Reset instructions sent if an account matches that email.', 'تم إرسال تعليمات الاستعادة إذا كان البريد مسجلاً لدينا.'));
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <AuthShowcasePanel
          titleEn="Recover access to your CODLY account"
          titleAr="استعد الوصول إلى حسابك في كودلي بسهولة"
          subtitleEn="Enter your account email and we will send you a secure link to set a new password and jump back in."
          subtitleAr="أدخل بريدك الإلكتروني وسنرسل لك رابطاً آمناً لتعيين كلمة مرور جديدة والعودة فوراً."
        />

        <div className="auth-form-panel">
          <Link to="/login" className="auth-back-link">
            <ArrowLeft size={15} /> {t('Back to Sign In', 'العودة إلى تسجيل الدخول')}
          </Link>

          <div className="auth-form-header">
            <h1>{t('Reset your password', 'استعادة كلمة المرور')}</h1>
            <p>
              {t(
                'Enter the email address associated with your Student, Instructor, or Admin account.',
                'أدخل البريد الإلكتروني المرتبط بحسابك (طالب أو مدرب أو إدارة).'
              )}
            </p>
          </div>

          {sent ? (
            <div className="auth-success-box">
              <CheckCircle2 size={20} />
              <div>
                <strong>{t('Check your inbox', 'تحقق من بريدك الإلكتروني')}</strong>
                <p>
                  {t(
                    `If ${email} is registered on CODLY, password reset instructions are on the way.`,
                    `إذا كان البريد ${email} مسجلاً على كودلي، فقد أرسلنا تعليمات استعادة كلمة المرور.`
                  )}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label htmlFor="reset-email">{t('Account Email', 'البريد الإلكتروني للحساب')}</label>
                <div className="auth-input-wrap">
                  <Mail size={16} className="auth-input-icon" aria-hidden="true" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary auth-submit-btn">
                {t('Send Reset Link', 'إرسال رابط الاستعادة')} <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
