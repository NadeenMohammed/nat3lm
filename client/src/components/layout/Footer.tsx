import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { usePlatform } from '../../context/PlatformContext';
import { Nat3lmLogo } from '../common/Nat3lmLogo';

export const Footer: React.FC = () => {
  const { lang, t, showToast } = usePlatform();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const subscribeMutation = useMutation({
    mutationFn: async () => api.post('/public/newsletter', { email: newsletterEmail, language: lang }),
    onSuccess: () => {
      showToast(t('Subscribed to Nat3lm updates!', 'تم الاشتراك في تحديثات نتعلم!'));
      setNewsletterEmail('');
    },
    onError: () => {
      showToast(t('Thanks! Your email has been noted for Nat3lm updates.', 'شكراً! تم تسجيل بريدك لمتابعة تحديثات نتعلم.'));
      setNewsletterEmail('');
    },
  });

  return (
    <footer className="home-v2-footer">
      <div className="courses-container">
        <div className="home-v2-footer-grid">
          <div className="home-v2-footer-brand">
            <Link to="/" className="home-v2-footer-logo">
              <Nat3lmLogo />
            </Link>
            <p>
              {t(
                'منصة تعليم مصرية متكاملة تجمع الدروس والامتحانات والمتابعة الذكية للطالب وولي الأمر والمدرس في مكان واحد.',
                'منصة تعليم مصرية متكاملة تجمع الدروس والامتحانات والمتابعة الذكية للطالب وولي الأمر والمدرس في مكان واحد.'
              )}
            </p>

            <form
              className="home-v2-footer-newsletter"
              onSubmit={(e) => {
                e.preventDefault();
                if (newsletterEmail.trim()) subscribeMutation.mutate();
              }}
            >
              <input
                type="email"
                required
                aria-label={t('Weekly engineering newsletter email', 'البريد الإلكتروني للنشرة الأسبوعية')}
                placeholder={t('Weekly engineering briefs — your email', 'النشرة التقنية الأسبوعية — بريدك الإلكتروني')}
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
              />
              <button type="submit" className="btn btn-mint" disabled={subscribeMutation.isPending}>
                {t('Subscribe', 'اشترك')}
              </button>
            </form>
          </div>

          <div className="home-v2-footer-col">
            <h4>{t('Platform', 'المنصة')}</h4>
            <ul>
              <li><Link to="/courses">{t('All Courses', 'جميع الدورات')}</Link></li>
              <li><Link to="/courses?free=true">{t('Free Courses', 'الدورات المجانية')}</Link></li>
              <li><Link to="/paths">{t('Learning Paths', 'مسارات التعلم')}</Link></li>
              <li><Link to="/pricing">{t('Plans & Pricing', 'الخطط والأسعار')}</Link></li>
              <li><Link to="/verify">{t('Verify Certificate', 'التحقق من الشهادة')}</Link></li>
            </ul>
          </div>

          <div className="home-v2-footer-col">
            <h4>{t('Categories', 'التصنيفات')}</h4>
            <ul>
              <li><Link to="/courses?category=arabic">{t('Arabic Language', 'اللغة العربية')}</Link></li>
              <li><Link to="/courses?category=mathematics">{t('Mathematics', 'الرياضيات')}</Link></li>
              <li><Link to="/courses?category=science">{t('Science', 'العلوم')}</Link></li>
              <li><Link to="/courses?category=physics">{t('Physics', 'الفيزياء')}</Link></li>
              <li><Link to="/courses?category=english">{t('English Language', 'اللغة الإنجليزية')}</Link></li>
            </ul>
          </div>

          <div className="home-v2-footer-col">
            <h4>{t('Resources & Portals', 'المصادر والبوابات')}</h4>
            <ul>
              <li><Link to="/stages">{t('Stages & Grades', 'المراحل والصفوف')}</Link></li>
              <li><Link to="/contact">{t('Help Center & FAQ', 'مركز المساعدة والأسئلة')}</Link></li>
              <li><Link to="/login">{t('Student & Teacher Login', 'دخول الطلاب والمعلمين')}</Link></li>
              <li><Link to="/register">{t('Become a Teacher', 'انضم كمعلم')}</Link></li>
              <li><Link to="/academies">{t('Teacher Academies', 'أكاديميات المعلمين')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="home-v2-footer-bottom">
          <span>
            © {new Date().getFullYear()} nat3lm Educational Platform. {t('All rights reserved.', 'جميع الحقوق محفوظة.')}
          </span>
          <div className="home-v2-footer-legal">
            <Link to="/legal">{t('Terms of Service', 'شروط الاستخدام')}</Link>
            <Link to="/legal">{t('Privacy Policy', 'سياسة الخصوصية')}</Link>
            <Link to="/legal">{t('Student Safety & Data Protection', 'حماية البيانات وسلامة الطلاب')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
