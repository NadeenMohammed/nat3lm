import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  FileCode2,
  Globe,
  Heart,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Play,
  PlayCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { api } from '../../lib/api';
import { usePlatform } from '../../context/PlatformContext';
import { fallbackCategories, fallbackCourses } from '../../data/catalogFallback';
import {
  buildCurriculumSections,
  ensureTermStructuredSections,
  extractTermFromTitle,
  getActiveSchoolTerm,
  stripTermPrefix,
} from '../../data/curriculumStructure';
import {
  CourseCard,
  CourseThumbnailArt,
  formatEnrolledCount,
  formatCoursePrice,
  getBadgeLabel,
  getCourseMetadata,
  getLevelLabel,
} from '../../components/courses/CourseCard';

const WISHLIST_STORAGE_KEY = 'codly_wishlist_courses';

function readWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface CourseDetailExtra {
  descriptionEn: string;
  descriptionAr: string;
  outcomesEn: string[];
  outcomesAr: string[];
  prerequisitesEn: string[];
  prerequisitesAr: string[];
  audienceEn: string[];
  audienceAr: string[];
  previewCode: string;
  previewOutput: string;
  sections: Array<{
    id: string;
    titleEn: string;
    titleAr: string;
    lessons: Array<{ id: string; titleEn: string; titleAr: string; type: string; durationMin?: number; durationSeconds?: number }>;
  }>;
}

const fallbackCourseContent: Record<string, CourseDetailExtra> = {
  fullstack: {
    descriptionEn:
      'Design and build a complete SaaS application from the first database table to a production-ready release. Work with TypeScript, React, Node.js, Express, Prisma, and PostgreSQL while learning how to structure secure, maintainable software.',
    descriptionAr:
      'صمّم وابنِ تطبيق SaaS متكاملًا من أول جدول في قاعدة البيانات حتى الإطلاق. استخدم TypeScript وReact وNode.js وExpress وPrisma وPostgreSQL، وتعلم بناء برمجيات آمنة وسهلة الصيانة.',
    outcomesEn: [
      'Model relational data and write reliable PostgreSQL queries with Prisma.',
      'Build strongly-typed REST APIs and responsive React interfaces.',
      'Implement JWT authentication, RBAC authorization, validation, and tests.',
      'Deploy a complete full-stack SaaS capstone with production best practices.',
    ],
    outcomesAr: [
      'نمذجة البيانات العلائقية وكتابة استعلامات PostgreSQL موثوقة باستخدام Prisma.',
      'بناء واجهات REST محكمة الأنواع وواجهات React متجاوبة.',
      'تنفيذ المصادقة بـ JWT والصلاحيات والتحقق من البيانات والاختبارات.',
      'نشر مشروع SaaS متكامل وفق أفضل ممارسات بيئة الإنتاج.',
    ],
    prerequisitesEn: [
      'Basic familiarity with JavaScript or any programming language',
      'HTML & CSS fundamentals (helpful, not mandatory)',
      'A computer with Node.js or use our built-in CODLY Coding Lab',
    ],
    prerequisitesAr: [
      'معرفة أساسية بلغة JavaScript أو أي لغة برمجة أخرى',
      'أساسيات HTML وCSS (مفيدة ولكن ليست شرطاً صارماً)',
      'حاسوب مع Node.js أو الاستخدام المباشر لمختبر كودلي السحابي',
    ],
    audienceEn: [
      'Frontend developers ready to become Full-Stack engineers',
      'CS students building a standout portfolio SaaS project',
      'Developers transitioning to TypeScript and relational databases',
    ],
    audienceAr: [
      'مطورو الواجهات الأمامية الراغبون في الانتقال لتطوير Full-Stack',
      'طلاب علوم الحاسب لبناء مشروع SaaS مميز لملف الأعمال',
      'المطورون الراغبون في إتقان TypeScript وقواعد البيانات العلائقية',
    ],
    previewCode: `interface CourseDTO {\n  id: string;\n  title: string;\n  price: number;\n}\n\nexport async function publishCourse(course: CourseDTO) {\n  return { ...course, status: 'PUBLISHED', publishedAt: new Date().toISOString() };\n}`,
    previewOutput: '✓ Type-checked with 0 errors • Status: PUBLISHED',
    sections: [
      {
        id: 'fullstack-1',
        titleEn: 'TypeScript & Application Foundations',
        titleAr: 'أساسيات TypeScript وهيكلة التطبيقات',
        lessons: [
          { id: 'fullstack-1-1', titleEn: 'Types, Interfaces & Project Architecture', titleAr: 'الأنواع والواجهات وهيكلة المشروع', type: 'VIDEO', durationMin: 18 },
          { id: 'fullstack-1-2', titleEn: 'Build a Typed Zod Validation Utility', titleAr: 'بناء أداة تحقق آمنة باستخدام Zod', type: 'CODING', durationMin: 28 },
          { id: 'fullstack-1-3', titleEn: 'Error Handling & Strict Config Patterns', titleAr: 'إدارة الأخطاء وأنماط الإعداد الصارم', type: 'VIDEO', durationMin: 15 },
        ],
      },
      {
        id: 'fullstack-2',
        titleEn: 'PostgreSQL, Prisma & REST API Design',
        titleAr: 'PostgreSQL وPrisma وتصميم واجهات API',
        lessons: [
          { id: 'fullstack-2-1', titleEn: 'Relational Schema Modeling & Migrations', titleAr: 'نمذجة العلاقات وترحيل المخطط', type: 'VIDEO', durationMin: 24 },
          { id: 'fullstack-2-2', titleEn: 'Create a Validated Express Endpoint', titleAr: 'إنشاء نقطة REST مع التحقق من البيانات', type: 'CODING', durationMin: 32 },
          { id: 'fullstack-2-3', titleEn: 'JWT Refresh Tokens & Role Guards', titleAr: 'مصادقة JWT وحماية الصلاحيات', type: 'CODING', durationMin: 35 },
        ],
      },
      {
        id: 'fullstack-3',
        titleEn: 'React Integration, Security & Production Release',
        titleAr: 'تكامل React والأمان والإطلاق الإنتاجي',
        lessons: [
          { id: 'fullstack-3-1', titleEn: 'Connect React Query to Your Typed API', titleAr: 'ربط React Query بالواجهة البرمجية', type: 'CODING', durationMin: 30 },
          { id: 'fullstack-3-2', titleEn: 'Ship the Complete SaaS Capstone', titleAr: 'إطلاق المشروع النهائي لتطبيق SaaS', type: 'PROJECT', durationMin: 45 },
        ],
      },
    ],
  },
  python: {
    descriptionEn:
      'A friendly, project-based introduction to Python for learners starting from zero. Practice with short coding challenges as you learn to turn ideas into clear, working programs.',
    descriptionAr:
      'مقدمة مبسطة وعملية إلى بايثون للمبتدئين من الصفر. تدرب بتحديات قصيرة وتعلم تحويل الأفكار إلى برامج واضحة تعمل بكفاءة.',
    outcomesEn: [
      'Use variables, strings, numbers, and clean input/output.',
      'Write conditions, loops, and reusable modular functions.',
      'Organize real data using lists, tuples, and dictionaries.',
      'Create and present an interactive Python capstone game.',
    ],
    outcomesAr: [
      'استخدام المتغيرات والنصوص والأرقام والإدخال والإخراج بوضوح.',
      'كتابة الشروط والحلقات والدوال القابلة لإعادة الاستخدام.',
      'تنظيم البيانات باستخدام القوائم والقواميس وهياكل البيانات.',
      'إنشاء وتقديم مشروع بايثون تفاعلي متكامل.',
    ],
    prerequisitesEn: [
      'No prior coding experience required — starts from zero!',
      'Curiosity and willingness to solve short coding exercises',
    ],
    prerequisitesAr: [
      'لا يشترط أي خبرة برمجية سابقة — نبدأ من الصفر تماماً',
      'شغف بالتعلم وحل التمارين البرمجية القصيرة',
    ],
    audienceEn: [
      'Absolute beginners writing their very first program',
      'Students preparing for Data Science, AI, or Backend tracks',
      'Professionals looking to automate repetitive daily tasks',
    ],
    audienceAr: [
      'المبتدئون تماماً في كتابة أول برنامج لهم',
      'الطلاب المستعدون لمسارات علوم البيانات والذكاء الاصطناعي',
      'المهنيون الراغبون في أتمتة المهام اليومية باستخدام بايثون',
    ],
    previewCode: `scores = [92, 88, 96, 100]\naverage = sum(scores) / len(scores)\nprint(f"CODLY Learner Average: {average:.1f}%")`,
    previewOutput: 'CODLY Learner Average: 94.0%',
    sections: [
      {
        id: 'python-1',
        titleEn: 'Meet Python & Write Your First Program',
        titleAr: 'تعرف على بايثون واكتب أول برنامج',
        lessons: [
          { id: 'python-1-1', titleEn: 'Your First Python Program in CODLY Lab', titleAr: 'أول برنامج لك بلغة بايثون', type: 'CODING', durationMin: 14 },
          { id: 'python-1-2', titleEn: 'Variables, Text Formatting & Numbers', titleAr: 'المتغيرات وتنسيق النصوص والأرقام', type: 'VIDEO', durationMin: 18 },
        ],
      },
      {
        id: 'python-2',
        titleEn: 'Make Decisions & Repeat Actions',
        titleAr: 'اتخاذ القرارات وتكرار الأوامر',
        lessons: [
          { id: 'python-2-1', titleEn: 'If Statements and Logical Comparisons', titleAr: 'الشروط والمقارنات المنطقية', type: 'CODING', durationMin: 22 },
          { id: 'python-2-2', titleEn: 'Loops, Patterns & Debugging Mistakes', titleAr: 'الحلقات والأنماط وتصحيح الأخطاء', type: 'CODING', durationMin: 25 },
        ],
      },
      {
        id: 'python-3',
        titleEn: 'Functions, Collections & Mini Project',
        titleAr: 'الدوال وهياكل البيانات والمشروع الصغير',
        lessons: [
          { id: 'python-3-1', titleEn: 'Functions, Lists & Dictionaries', titleAr: 'الدوال والقوائم والقواميس', type: 'VIDEO', durationMin: 24 },
          { id: 'python-3-2', titleEn: 'Build an Interactive Quiz Game', titleAr: 'بناء لعبة أسئلة تفاعلية', type: 'PROJECT', durationMin: 35 },
        ],
      },
    ],
  },
  kids: {
    descriptionEn:
      'A creative coding adventure for ages 8–14. Young learners use logic, simple algorithms, and coordinates to make games and interactive stories while building confidence through hands-on challenges.',
    descriptionAr:
      'مغامرة برمجية إبداعية للأعمار من 8 إلى 14 سنة. يستخدم المتعلمون المنطق والخوارزميات والإحداثيات لصنع ألعاب وقصص تفاعلية وبناء الثقة عبر تحديات عملية.',
    outcomesEn: [
      'Explain how step-by-step instructions help computers solve problems.',
      'Use sequences, loops, and conditions inside playful challenges.',
      'Design a game using characters, events, scoring, and coordinates.',
      'Share a finished mini-game with family via the Parent Portal.',
    ],
    outcomesAr: [
      'شرح كيف تساعد التعليمات المتسلسلة الحاسوب على حل المشكلات.',
      'استخدام التسلسل والحلقات والشروط داخل تحديات ممتعة.',
      'تصميم لعبة باستخدام الشخصيات والأحداث والنقاط والإحداثيات.',
      'مشاركة لعبة صغيرة مكتملة مع الأسرة عبر بوابة ولي الأمر.',
    ],
    prerequisitesEn: [
      'Designed specifically for ages 8–14 with zero coding experience',
      'Basic reading and mouse/keyboard skills',
    ],
    prerequisitesAr: [
      'مصمم خصيصاً للأعمار من 8 إلى 14 سنة دون خبرة سابقة',
      'مهارات قراءة واستخدام أساسي للوحة المفاتيح والفأرة',
    ],
    audienceEn: [
      'Young creators who love games, puzzles, and storytelling',
      'Parents seeking a safe, structured STEM curriculum with live progress tracking',
    ],
    audienceAr: [
      'المبدعون الصغار المحبون للألعاب والألغاز والقصص',
      'أولياء الأمور الباحثون عن منهج تقني آمن ومنظم بمتابعة مباشرة',
    ],
    previewCode: `player_x = 0\nfor step in range(3):\n    player_x += 10\n    print(f"Hero moved to position {player_x} ⭐")`,
    previewOutput: 'Hero moved to position 30 ⭐',
    sections: [
      {
        id: 'kids-1',
        titleEn: 'Adventures in Logic',
        titleAr: 'مغامرات في المنطق البرمجي',
        lessons: [
          { id: 'kids-1-1', titleEn: 'How Computers Follow Instructions', titleAr: 'كيف تتبع الحواسيب التعليمات؟', type: 'VIDEO', durationMin: 12 },
          { id: 'kids-1-2', titleEn: 'Create a Step-by-Step Algorithm', titleAr: 'إنشاء خوارزمية خطوة بخطوة', type: 'CODING', durationMin: 18 },
        ],
      },
      {
        id: 'kids-2',
        titleEn: 'Characters, Events & Game Rules',
        titleAr: 'الشخصيات والأحداث وقواعد اللعبة',
        lessons: [
          { id: 'kids-2-1', titleEn: 'Make a Character Move & Jump', titleAr: 'تحريك شخصية وقفزها في اللعبة', type: 'CODING', durationMin: 20 },
          { id: 'kids-2-2', titleEn: 'Add Score, Loops & Challenges', titleAr: 'إضافة النقاط والحلقات والتحديات', type: 'CODING', durationMin: 22 },
        ],
      },
      {
        id: 'kids-3',
        titleEn: 'Build & Present Your Mini-Game',
        titleAr: 'ابنِ لعبتك الصغيرة وقدمها',
        lessons: [
          { id: 'kids-3-1', titleEn: 'Design Your Game Level', titleAr: 'تصميم مرحلة اللعبة', type: 'PROJECT', durationMin: 25 },
          { id: 'kids-3-2', titleEn: 'Playtest and Show Your Creation', titleAr: 'اختبار اللعبة وعرض إبداعك', type: 'PROJECT', durationMin: 20 },
        ],
      },
    ],
  },
  mobile: {
    descriptionEn:
      'Build a cross-platform mobile app with React Native, Expo, and TypeScript. Learn navigation, accessible interface patterns, API integration, offline-friendly state, and preparing an app for release.',
    descriptionAr:
      'ابنِ تطبيقًا متعدد المنصات باستخدام React Native وExpo وTypeScript. تعلم التنقل والواجهات الميسرة وربط APIs وإدارة البيانات دون اتصال وتجهيز التطبيق للنشر.',
    outcomesEn: [
      'Create reusable React Native screens and native-feeling components.',
      'Implement stack/tab navigation, forms, and accessible interactions.',
      'Connect your mobile app to a REST API with clean loading/error states.',
      'Prepare a polished iOS & Android build ready for store delivery.',
    ],
    outcomesAr: [
      'إنشاء شاشات ومكونات قابلة لإعادة الاستخدام في React Native.',
      'تنفيذ التنقل والنماذج والتفاعلات الميسرة.',
      'ربط التطبيق بواجهة REST ومعالجة التحميل والأخطاء.',
      'تجهيز تطبيق متكامل للاختبار والنشر في المتاجر.',
    ],
    prerequisitesEn: ['Familiarity with React fundamentals and TypeScript basics'],
    prerequisitesAr: ['إلمام بأساسيات React وTypeScript'],
    audienceEn: [
      'React web developers expanding into iOS & Android apps',
      'Entrepreneurs & engineers shipping cross-platform MVPs',
    ],
    audienceAr: [
      'مطورو React الراغبون في بناء تطبيقات iOS وAndroid',
      'المهندسون ورواد الأعمال لإطلاق تطبيقات متعددة المنصات',
    ],
    previewCode: `export function CourseBanner({ title }: { title: string }) {\n  return { screen: 'MobileHome', badge: 'iOS + Android', title };\n}`,
    previewOutput: '✓ Metro bundler ready • iOS & Android preview active',
    sections: [
      {
        id: 'mobile-1',
        titleEn: 'React Native & Expo Essentials',
        titleAr: 'أساسيات React Native وExpo',
        lessons: [
          { id: 'mobile-1-1', titleEn: 'From Web Components to Native Interfaces', titleAr: 'من مكونات الويب إلى الواجهات الأصلية', type: 'VIDEO', durationMin: 18 },
          { id: 'mobile-1-2', titleEn: 'Style Responsive Mobile Screens', titleAr: 'تنسيق شاشات جوال متجاوبة', type: 'CODING', durationMin: 26 },
        ],
      },
      {
        id: 'mobile-2',
        titleEn: 'Navigation, Forms & Device Features',
        titleAr: 'التنقل والنماذج وخصائص الجهاز',
        lessons: [
          { id: 'mobile-2-1', titleEn: 'Navigation and App Structure', titleAr: 'التنقل وهيكلة التطبيق', type: 'CODING', durationMin: 28 },
          { id: 'mobile-2-2', titleEn: 'Forms, Validation & Accessibility', titleAr: 'النماذج والتحقق وإمكانية الوصول', type: 'CODING', durationMin: 24 },
        ],
      },
      {
        id: 'mobile-3',
        titleEn: 'APIs, Testing & Store Release',
        titleAr: 'واجهات APIs والاختبار والإطلاق',
        lessons: [
          { id: 'mobile-3-1', titleEn: 'Connect to a Secure API', titleAr: 'الاتصال بواجهة API آمنة', type: 'CODING', durationMin: 30 },
          { id: 'mobile-3-2', titleEn: 'Build and Prepare Your App', titleAr: 'بناء التطبيق وتجهيزه للنشر', type: 'PROJECT', durationMin: 40 },
        ],
      },
    ],
  },
  cyber: {
    descriptionEn:
      'Learn to assess and improve security responsibly in authorized lab environments. Explore threat modeling, defensive monitoring, secure configuration, and incident response with an emphasis on protecting systems and users.',
    descriptionAr:
      'تعلم تقييم الأمن وتحسينه بمسؤولية داخل مختبرات مصرح بها. استكشف نمذجة التهديدات والمراقبة الدفاعية والإعداد الآمن والاستجابة للحوادث مع التركيز على حماية الأنظمة والمستخدمين.',
    outcomesEn: [
      'Map assets and identify security risks using structured threat models.',
      'Recognize and remediate OWASP Top 10 application weaknesses.',
      'Apply secure configuration, rate limiting, and defensive monitoring.',
      'Document security findings and deliver actionable mitigation reports.',
    ],
    outcomesAr: [
      'حصر الأصول وتحديد المخاطر باستخدام نماذج التهديدات.',
      'التعرف على أبرز نقاط ضعف تطبيقات الويب ومعالجتها.',
      'تطبيق الإعداد الآمن وممارسات المراقبة الدفاعية.',
      'توثيق النتائج واقتراح إجراءات تخفيف عملية.',
    ],
    prerequisitesEn: ['Understanding of HTTP, web apps, and basic command line usage'],
    prerequisitesAr: ['فهم أساسي لبروتوكول HTTP وتطبيقات الويب وسطر الأوامر'],
    audienceEn: [
      'Software engineers strengthening application security',
      'Aspiring blue-team analysts and security engineers',
    ],
    audienceAr: [
      'مهندسو البرمجيات الراغبون في تعزيز أمان التطبيقات',
      'المتخصصون الطامحون في مجال الدفاع السيبراني وتحليل المخاطر',
    ],
    previewCode: `const headers = {\n  'Content-Security-Policy': "default-src 'self'",\n  'X-Frame-Options': 'DENY',\n};\nconsole.log('Hardened headers applied:', Object.keys(headers).length);`,
    previewOutput: 'Hardened headers applied: 2 • Zero critical exposures',
    sections: [
      {
        id: 'cyber-1',
        titleEn: 'Security Foundations & Threat Modeling',
        titleAr: 'أساسيات الأمن ونمذجة التهديدات',
        lessons: [
          { id: 'cyber-1-1', titleEn: 'Assets, Trust Boundaries & Risk', titleAr: 'الأصول وحدود الثقة والمخاطر', type: 'VIDEO', durationMin: 20 },
          { id: 'cyber-1-2', titleEn: 'Map an Application Attack Surface', titleAr: 'رسم سطح الهجوم لتطبيق', type: 'CODING', durationMin: 28 },
        ],
      },
      {
        id: 'cyber-2',
        titleEn: 'Application Defense & Secure Configuration',
        titleAr: 'حماية التطبيقات والإعداد الآمن',
        lessons: [
          { id: 'cyber-2-1', titleEn: 'Authentication, Access & Input Safety', titleAr: 'المصادقة والصلاحيات وسلامة المدخلات', type: 'VIDEO', durationMin: 26 },
          { id: 'cyber-2-2', titleEn: 'Harden a Practice Application', titleAr: 'تعزيز أمان تطبيق تدريبي', type: 'CODING', durationMin: 34 },
        ],
      },
      {
        id: 'cyber-3',
        titleEn: 'Monitoring, Response & Reporting',
        titleAr: 'المراقبة والاستجابة والتقارير',
        lessons: [
          { id: 'cyber-3-1', titleEn: 'Read Security Events and Alerts', titleAr: 'قراءة الأحداث والتنبيهات الأمنية', type: 'VIDEO', durationMin: 22 },
          { id: 'cyber-3-2', titleEn: 'Write a Defensive Assessment', titleAr: 'كتابة تقييم أمني دفاعي', type: 'PROJECT', durationMin: 40 },
        ],
      },
    ],
  },
  cloud: {
    descriptionEn:
      'Learn the practical workflow for shipping dependable services. Package applications with Docker, understand Kubernetes deployments, add health checks and observability, and automate repeatable delivery pipelines.',
    descriptionAr:
      'تعلم خطوات إطلاق خدمات موثوقة. جهّز التطبيقات باستخدام Docker، وافهم نشر Kubernetes، وأضف فحوصات الصحة والمراقبة وأتمت مسارات التسليم المتكررة.',
    outcomesEn: [
      'Build smaller, multi-stage, and safer Docker container images.',
      'Configure Kubernetes Deployments, Services, and readiness probes.',
      'Add structured logging, health checks, and observability dashboards.',
      'Design automated CI/CD workflows for reliable zero-downtime releases.',
    ],
    outcomesAr: [
      'بناء صور Docker أصغر وأكثر أمانًا لخدمات التطبيقات.',
      'إعداد أحمال Kubernetes والخدمات وفحوصات الجاهزية.',
      'إضافة السجلات المهيكلة والمراقبة الأساسية.',
      'تصميم مسار CI/CD لإطلاق التطبيقات بثقة ودون توقف.',
    ],
    prerequisitesEn: ['Basic familiarity with Linux terminal and web server concepts'],
    prerequisitesAr: ['معرفة أساسية بسطر أوامر Linux ومفاهيم الخوادم'],
    audienceEn: [
      'Backend engineers deploying scalable cloud services',
      'Aspiring DevOps and Site Reliability Engineers (SRE)',
    ],
    audienceAr: [
      'مهندسو الخلفية الراغبون في نشر خدمات سحابية قابلة للتوسع',
      'المتخصصون الطامحون في مجالات DevOps وهندسة الاعتمادية',
    ],
    previewCode: `FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev`,
    previewOutput: '✓ Multi-stage image built: 84MB (62% smaller)',
    sections: [
      {
        id: 'cloud-1',
        titleEn: 'Containerize Applications with Docker',
        titleAr: 'تحويل التطبيقات إلى حاويات باستخدام Docker',
        lessons: [
          { id: 'cloud-1-1', titleEn: 'Build Your First Secure Image', titleAr: 'بناء أول صورة حاوية آمنة', type: 'CODING', durationMin: 22 },
          { id: 'cloud-1-2', titleEn: 'Networks, Volumes & Compose', titleAr: 'الشبكات والتخزين وCompose', type: 'VIDEO', durationMin: 24 },
        ],
      },
      {
        id: 'cloud-2',
        titleEn: 'Kubernetes Workloads & Operations',
        titleAr: 'أحمال Kubernetes وعمليات التشغيل',
        lessons: [
          { id: 'cloud-2-1', titleEn: 'Deployments, Services & Configuration', titleAr: 'النشر والخدمات والإعدادات', type: 'VIDEO', durationMin: 28 },
          { id: 'cloud-2-2', titleEn: 'Health Checks and Safe Rollouts', titleAr: 'فحوصات الصحة والنشر التدريجي الآمن', type: 'CODING', durationMin: 30 },
        ],
      },
      {
        id: 'cloud-3',
        titleEn: 'CI/CD, Observability & Capstone',
        titleAr: 'CI/CD والمراقبة والمشروع النهائي',
        lessons: [
          { id: 'cloud-3-1', titleEn: 'Automate a Build and Release Pipeline', titleAr: 'أتمتة مسار البناء والإطلاق', type: 'CODING', durationMin: 32 },
          { id: 'cloud-3-2', titleEn: 'Deploy a Service with a Runbook', titleAr: 'نشر خدمة مع دليل تشغيل', type: 'PROJECT', durationMin: 42 },
        ],
      },
    ],
  },
  ml: {
    descriptionEn:
      'Build a complete machine-learning workflow, from exploring a dataset to serving a useful model. Practice feature preparation, baseline models, evaluation, experiment tracking, and deployment with Python tools.',
    descriptionAr:
      'ابنِ مسار تعلم آلي متكاملًا من استكشاف البيانات إلى تقديم نموذج مفيد. تدرب على تجهيز الخصائص والنماذج الأولية والتقييم وتتبع التجارب والنشر باستخدام أدوات بايثون.',
    outcomesEn: [
      'Explore messy datasets and build dependable baseline models.',
      'Train reproducible models using scikit-learn pipelines.',
      'Select evaluation metrics and diagnose overfitting or data leakage.',
      'Package and serve real-time predictions behind a clean API.',
    ],
    outcomesAr: [
      'استكشاف البيانات الخام وبناء نموذج أولي موثوق.',
      'تدريب النماذج باستخدام مسارات scikit-learn قابلة لإعادة الإنتاج.',
      'اختيار مقاييس التقييم واكتشاف فرط التعلّم وتسرب البيانات.',
      'تقديم التنبؤات عبر واجهة API عملية.',
    ],
    prerequisitesEn: ['Python foundations (variables, functions, lists) and high-school math'],
    prerequisitesAr: ['أساسيات بايثون (المتغيرات والدوال والقوائم) ومبادئ الرياضيات'],
    audienceEn: [
      'Python learners stepping into Machine Learning & AI engineering',
      'Data analysts building predictive models for production',
    ],
    audienceAr: [
      'متعلمو بايثون الراغبون في دخول مجال التعلم الآلي والذكاء الاصطناعي',
      'محللو البيانات لبناء ونشر نماذج تنبؤية عملية',
    ],
    previewCode: `from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\npipe = make_pipeline(StandardScaler(), LogisticRegression())`,
    previewOutput: '✓ Cross-val F1 Score: 0.946 • Ready to export',
    sections: [
      {
        id: 'ml-1',
        titleEn: 'Data Exploration & Baseline Models',
        titleAr: 'استكشاف البيانات والنماذج الأولية',
        lessons: [
          { id: 'ml-1-1', titleEn: 'From Raw Data to a Baseline Model', titleAr: 'من البيانات الخام إلى نموذج أولي', type: 'CODING', durationMin: 24 },
          { id: 'ml-1-2', titleEn: 'Features, Splits & Preventing Leakage', titleAr: 'الخصائص وتقسيم البيانات ومنع التسرب', type: 'VIDEO', durationMin: 22 },
        ],
      },
      {
        id: 'ml-2',
        titleEn: 'Pipelines, Training & Evaluation',
        titleAr: 'المسارات والتدريب والتقييم',
        lessons: [
          { id: 'ml-2-1', titleEn: 'Build a Reproducible Training Pipeline', titleAr: 'بناء مسار تدريب قابل لإعادة الإنتاج', type: 'CODING', durationMin: 32 },
          { id: 'ml-2-2', titleEn: 'Metrics, Validation & Error Analysis', titleAr: 'المقاييس والتحقق وتحليل الأخطاء', type: 'VIDEO', durationMin: 26 },
        ],
      },
      {
        id: 'ml-3',
        titleEn: 'Experiment Tracking & Model Delivery',
        titleAr: 'تتبع التجارب وتقديم النموذج',
        lessons: [
          { id: 'ml-3-1', titleEn: 'Compare Experiments and Save a Model', titleAr: 'مقارنة التجارب وحفظ النموذج', type: 'CODING', durationMin: 28 },
          { id: 'ml-3-2', titleEn: 'Serve Predictions Through an API', titleAr: 'تقديم التنبؤات عبر واجهة API', type: 'PROJECT', durationMin: 45 },
        ],
      },
    ],
  },
  design: {
    descriptionEn:
      'Practice the end-to-end product design process: understand people, map their goals, prototype thoughtful interfaces, and test ideas before they become code. Build accessible, consistent experiences supported by a design system.',
    descriptionAr:
      'تدرب على عملية تصميم المنتجات من البداية للنهاية: افهم المستخدمين، وحدد أهدافهم، وصمم نماذج أولية مدروسة، واختبر الأفكار قبل تحويلها إلى كود. أنشئ تجارب متناسقة وميسرة.',
    outcomesEn: [
      'Turn user interviews and research into clear product stories.',
      'Create wireframes, user journeys, and clean visual hierarchies.',
      'Prototype responsive, WCAG-accessible interfaces with design tokens.',
      'Run structured usability tests and iterate from real evidence.',
    ],
    outcomesAr: [
      'تحويل مقابلات المستخدمين إلى قصص استخدام واضحة.',
      'إنشاء المخططات الأولية ورحلات المستخدم والتدرج البصري.',
      'تصميم نماذج أولية ميسرة ومتجاوبة بنظام تصميم متكامل.',
      'إجراء اختبارات قابلية الاستخدام وتحسين التصميم بناءً على النتائج.',
    ],
    prerequisitesEn: ['No prior design or coding tools required — Figma basics taught inside'],
    prerequisitesAr: ['لا يشترط خبرة سابقة في التصميم أو البرمجة — نشرح أساسيات Figma بالكامل'],
    audienceEn: [
      'Aspiring UI/UX designers building their first case studies',
      'Frontend engineers wanting stronger visual & UX craftsmanship',
    ],
    audienceAr: [
      'المصممون الطامحون لبناء أول دراسات حالة في ملف أعمالهم',
      'مطورو الواجهات الأمامية لتعزيز حس التصميم وتجربة المستخدم',
    ],
    previewCode: `:root {\n  --brand-primary: #4F46E5;\n  --radius-card: 16px;\n  --contrast-ratio: 7.4; /* AAA Accessible */\n}`,
    previewOutput: '✓ Design Tokens Validated • WCAG AAA Contrast Pass',
    sections: [
      {
        id: 'design-1',
        titleEn: 'Research & Product Discovery',
        titleAr: 'البحث واكتشاف المنتج',
        lessons: [
          { id: 'design-1-1', titleEn: 'Turn Interviews into User Stories', titleAr: 'تحويل المقابلات إلى قصص استخدام', type: 'VIDEO', durationMin: 18 },
          { id: 'design-1-2', titleEn: 'Map a User Journey and Key Tasks', titleAr: 'رسم رحلة المستخدم والمهام الأساسية', type: 'PROJECT', durationMin: 26 },
        ],
      },
      {
        id: 'design-2',
        titleEn: 'Wireframes, Visual Hierarchy & Prototypes',
        titleAr: 'المخططات والتدرج البصري والنماذج الأولية',
        lessons: [
          { id: 'design-2-1', titleEn: 'Sketch and Structure an Interface', titleAr: 'رسم وهيكلة واجهة مستخدم', type: 'VIDEO', durationMin: 22 },
          { id: 'design-2-2', titleEn: 'Prototype a Responsive Flow', titleAr: 'تصميم تدفق تفاعلي متجاوب', type: 'PROJECT', durationMin: 30 },
        ],
      },
      {
        id: 'design-3',
        titleEn: 'Design Systems & Usability Testing',
        titleAr: 'نظم التصميم واختبار سهولة الاستخدام',
        lessons: [
          { id: 'design-3-1', titleEn: 'Create Accessible UI Components', titleAr: 'إنشاء مكونات واجهة ميسرة', type: 'CODING', durationMin: 28 },
          { id: 'design-3-2', titleEn: 'Test, Learn and Refine the Product', titleAr: 'اختبار المنتج وتحسينه', type: 'PROJECT', durationMin: 36 },
        ],
      },
    ],
  },
};

const instructorBios: Record<string, { roleEn: string; roleAr: string; bioEn: string; bioAr: string; gradient: string }> = {
  'Omar Khaled': {
    roleEn: 'Principal Full-Stack & Mobile Architect',
    roleAr: 'مهندس برمجيات متكامل وتطبيقات جوال رئيسي',
    bioEn: 'Over 10 years architecting production TypeScript web and React Native applications. Passionate about clean system design and hands-on mentorship.',
    bioAr: 'خبرة تتجاوز 10 سنوات في تصميم وتطوير تطبيقات الويب بـ TypeScript وتطبيقات React Native الإنتاجية.',
    gradient: 'linear-gradient(135deg, #4F46E5, #7657FF)',
  },
  'Nadia Mansour': {
    roleEn: 'Lead Python & Data Educator',
    roleAr: 'خبيرة تعليم بايثون وعلوم البيانات',
    bioEn: 'Educator and curriculum author helping thousands of learners write their first lines of Python with clarity, confidence, and practical mini-projects.',
    bioAr: 'مدربة ومصممة مناهج ساعدت آلاف المتعلمين على إتقان بايثون من الصفر عبر مشاريع وتمارين تطبيقية واضحة.',
    gradient: 'linear-gradient(135deg, #0EA5E9, #25D9C3)',
  },
  'Dr. Tarek Hassan': {
    roleEn: 'AI & Machine Learning Researcher',
    roleAr: 'باحث في الذكاء الاصطناعي والتعلم الآلي',
    bioEn: 'Former applied ML lead focused on bridging statistics, scikit-learn engineering pipelines, and real-world model deployment.',
    bioAr: 'قائد سابق لفرق التعلم الآلي التطبيقي، يركز على الربط بين الإحصاء وبناء ونشر نماذج الذكاء الاصطناعي.',
    gradient: 'linear-gradient(135deg, #7C3AED, #EC4899)',
  },
  'Salma Youssef': {
    roleEn: 'Youth Coding & Game Design Mentor',
    roleAr: 'مرشدة برمجة الأطفال وتصميم الألعاب',
    bioEn: 'Specializes in playful STEM education for ages 8–14, helping young coders turn imagination into interactive games and logical thinking.',
    bioAr: 'متخصصة في تعليم البرمجة الإبداعية للأعمار من 8 إلى 14 سنة وتحويل الأفكار إلى ألعاب تفاعلية.',
    gradient: 'linear-gradient(135deg, #10B981, #059669)',
  },
};

function createCurriculumCourseContent(course: (typeof fallbackCourses)[number]): CourseDetailExtra {
  const category = course.category;
  const gradeEn = course.subtitleEn.split(' • ')[0];
  const gradeAr = course.subtitleAr.split(' • ')[0];
  const sections = buildCurriculumSections({
    courseId: course.id,
    subjectSlug: category.slug,
    categoryNameEn: category.nameEn,
    categoryNameAr: category.nameAr,
    topicsEn: category.topicsEn,
    topicsAr: category.topicsAr,
  });

  return {
    descriptionEn: `A structured ${category.nameEn} course for ${gradeEn}, organized around the Egyptian school curriculum. Learn each topic through clear explanations, guided practice, and term-focused revision.`,
    descriptionAr: `مقرر منظم في ${category.nameAr} للصف ${gradeAr}، وفق المناهج الدراسية المصرية. ادرس كل موضوع بشرح واضح وتدريب موجه ومراجعة مركزة للترم.`,
    outcomesEn: [
      `Understand the core ${category.nameEn} concepts for ${gradeEn}.`,
      'Apply what you learn to curriculum-aligned exercises.',
      'Review your answers and prepare for term assessments.',
    ],
    outcomesAr: [
      `فهم المفاهيم الأساسية في ${category.nameAr} للصف ${gradeAr}.`,
      'تطبيق ما تعلمته من خلال تدريبات مرتبطة بالمنهج.',
      'مراجعة الإجابات والاستعداد لتقييمات الترم.',
    ],
    prerequisitesEn: ['No prior subject knowledge beyond the previous grade is required.'],
    prerequisitesAr: ['لا يُشترط سوى معرفة أساسيات المادة من الصف السابق.'],
    audienceEn: [`Students in ${gradeEn} following the Egyptian school curriculum.`],
    audienceAr: [`طلاب الصف ${gradeAr} وفق المناهج الدراسية المصرية.`],
    previewCode: '',
    previewOutput: '',
    sections,
  };
}

export const CourseDetailsPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, lang, t, showToast } = usePlatform();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [selectedTerm, setSelectedTerm] = useState<'all' | 1 | 2>('all');
  const [wishlisted, setWishlisted] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<Record<string, any> | null>(null);
  const [activeAnchor, setActiveAnchor] = useState<'overview' | 'curriculum' | 'instructor' | 'reviews'>('overview');
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'author' | 'faq'>('overview');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['course-details', slug],
    queryFn: async () => (await api.get(`/public/courses/${slug}`)).data,
    retry: false,
  });

  const fallbackCourse = fallbackCourses.find((c) => c.slug === slug);
  const fallbackContent = fallbackCourse
    ? fallbackCourseContent[fallbackCourse.id] ?? createCurriculumCourseContent(fallbackCourse)
    : undefined;

  const course = data?.course
    ? {
        ...fallbackContent,
        ...data.course,
        descriptionEn: data.course.descriptionEn || fallbackContent?.descriptionEn,
        descriptionAr: data.course.descriptionAr || fallbackContent?.descriptionAr,
        objectivesEn: data.course.objectivesEn?.length ? data.course.objectivesEn : fallbackContent?.outcomesEn,
        objectivesAr: data.course.objectivesAr?.length ? data.course.objectivesAr : fallbackContent?.outcomesAr,
        sections: ensureTermStructuredSections(data.course),
      }
    : fallbackCourse && fallbackContent
    ? { ...fallbackCourse, ...fallbackContent }
    : undefined;

  const isPreviewOnly = Boolean(fallbackCourse && !data?.course);
  const courseKey = String(course?.slug || course?.id || '');
  const realReviews: Record<string, any>[] = Array.isArray(data?.course?.reviews) ? data.course.reviews : [];

  const reviewMutation = useMutation({
    mutationFn: async (payload: { rating: number; comment: string }) => {
      const res = await api.post(`/student/courses/${course.id}/reviews`, payload);
      return res.data;
    },
    onSuccess: (resData) => {
      setReviewComment('');
      if (resData?.review) {
        queryClient.setQueryData(['course-details', slug], (old: any) => {
          if (!old?.course) return old;
          const existing = Array.isArray(old.course.reviews) ? old.course.reviews : [];
          const filtered = existing.filter((r: any) => r.userId !== resData.review.userId && r.id !== resData.review.id);
          const nextReviews = [resData.review, ...filtered];
          const avg = nextReviews.reduce((s: number, r: any) => s + Number(r.rating || 0), 0) / nextReviews.length;
          return {
            ...old,
            course: {
              ...old.course,
              reviews: nextReviews,
              rating: Number(avg.toFixed(1)),
              reviewCount: nextReviews.length,
            },
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: ['course-details', slug] });
      queryClient.invalidateQueries({ queryKey: ['public-courses'] });
      queryClient.invalidateQueries({ queryKey: ['public-home'] });
      showToast(t('Your review has been published!', 'تم نشر تقييمك بنجاح!'));
    },
    onError: (err: any) => {
      showToast(err?.response?.data?.error || err?.response?.data?.message || t('Could not submit review', 'تعذر إرسال التقييم'));
    },
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setAppliedCoupon(null);
    setCouponCode('');
    setPreviewOpen(false);
  }, [slug]);

  useEffect(() => {
    if (course?.sections?.length) {
      setExpandedSections({ [course.sections[0].id]: true });
    }
  }, [course?.id]);

  useEffect(() => {
    if (courseKey) {
      setWishlisted(readWishlist().includes(courseKey));
    }
  }, [courseKey]);

  const enrollMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        navigate('/login');
        return;
      }
      if (!data?.course) {
        showToast(t('Enrollment is unavailable while the course service is offline.', 'التسجيل غير متاح أثناء توقف خدمة الدورات.'));
        return;
      }
      const liveCourse = data.course;
      if (liveCourse.isFree || Number(liveCourse.price) === 0) {
        await api.post(`/student/enroll/${liveCourse.id}`);
        showToast(t('Enrolled successfully!', 'تم التسجيل في الدورة بنجاح!'));
        navigate(`/student/learn/${liveCourse.slug}`);
      } else {
        const checkout = await api.post('/commerce/checkout', {
          courseId: liveCourse.id,
          couponCode: (appliedCoupon || couponCode.trim()) || undefined,
          provider: 'STRIPE',
        });
        await api.post('/commerce/webhooks/verify', {
          orderId: checkout.data.order.id,
          provider: 'STRIPE',
        });
        showToast(t('Payment verified & course unlocked!', 'تم تأكيد الدفع وتفعيل الدورة!'));
        navigate(`/student/learn/${liveCourse.slug}`);
      }
    },
  });

  const relatedCourses = useMemo(() => {
    if (!course) return [];
    const others = fallbackCourses.filter((item) => item.slug !== course.slug);
    const sameCategory = others.filter((item) => item.category.slug === course.category?.slug);
    const rest = others.filter((item) => item.category.slug !== course.category?.slug);
    return [...sameCategory, ...rest].slice(0, 4);
  }, [course]);

  if (isLoading) {
    return (
      <div className="courses-container" style={{ padding: '3rem 1.25rem' }}>
        <div className="skeleton" style={{ height: '260px', marginBottom: '1.5rem' }} />
        <div className="skeleton" style={{ height: '320px' }} />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="courses-container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '2.5rem' }}>
          <h2 style={{ marginTop: 0 }}>{t('Course Not Found', 'لم يتم العثور على الدورة')}</h2>
          <p style={{ color: 'var(--muted)' }}>
            {t('The course you are looking for may have moved or is no longer listed.', 'ربما تم نقل الدورة التي تبحث عنها أو لم تعد متوفرة.')}
          </p>
          <Link to="/courses" className="btn btn-primary">
            {t('Back to Course Catalog', 'العودة إلى كتالوج الدورات')}
          </Link>
        </div>
      </div>
    );
  }

  const meta = getCourseMetadata(course);
  const badgeInfo = getBadgeLabel(meta.badge, lang);
  const fallbackCategory = fallbackCategories.find((cat) => cat.slug === course.category?.slug);
  const title = lang === 'ar' ? course.titleAr || course.titleEn : course.titleEn || course.titleAr;
  const subtitle = lang === 'ar' ? course.subtitleAr || course.subtitleEn : course.subtitleEn || course.subtitleAr;
  const description = lang === 'ar' ? course.descriptionAr || course.descriptionEn : course.descriptionEn || course.descriptionAr;
  const rawOutcomes =
    lang === 'ar'
      ? (Array.isArray(course.objectivesAr) && course.objectivesAr.length > 0 ? course.objectivesAr : course.objectivesEn) ?? course.outcomesAr
      : (Array.isArray(course.objectivesEn) && course.objectivesEn.length > 0 ? course.objectivesEn : course.objectivesAr) ?? course.outcomesEn;
  const outcomes: string[] = Array.isArray(rawOutcomes) ? rawOutcomes : [];
  const sections: Record<string, any>[] = course.sections ?? [];
  const totalLessons = sections.reduce((sum, sec) => sum + (sec.lessons?.length ?? 0), 0);

  const basePrice = Number(course.discountPrice ?? course.price ?? 0);
  const originalPrice = Number(course.price ?? 0);
  const isFree = Boolean(course.isFree) || basePrice === 0;
  const couponDiscount = appliedCoupon === 'CODLY20' && !isFree ? Math.round(basePrice * 0.2) : 0;
  const finalPrice = Math.max(0, basePrice - couponDiscount);
  const pctSaved =
    !isFree && originalPrice > finalPrice ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100) : 0;

  const instructorName =
    (lang === 'ar'
      ? course.instructor?.profile?.displayNameAr || course.instructor?.profile?.displayName
      : course.instructor?.profile?.displayName) ||
    `${course.instructor?.profile?.firstName || ''} ${course.instructor?.profile?.lastName || ''}`.trim() ||
    (lang === 'ar' ? 'مدرس نَتعلّم' : 'Nat3lm Teacher');
  const instructorInitials = instructorName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0])
    .join('')
    .toUpperCase();
  const instructorInfo = instructorBios[instructorName] ?? {
    roleEn: course.instructor?.instructorProfile?.headline || 'Egyptian Curriculum Teacher',
    roleAr: course.instructor?.instructorProfile?.headlineAr || 'مدرس للمناهج المصرية',
    bioEn:
      course.instructor?.profile?.bio ||
      'A dedicated teacher helping students understand the Egyptian curriculum through clear explanations and practice.',
    bioAr:
      course.instructor?.profile?.bio ||
      'مدرس يساعد الطلاب على فهم المناهج المصرية من خلال الشرح الواضح والتدريب العملي.',
    gradient: 'linear-gradient(135deg, #162A72, #F28A32)',
  };

  const allExpanded = sections.length > 0 && sections.every((sec) => expandedSections[sec.id]);

  const toggleAllSections = () => {
    const next: Record<string, boolean> = {};
    sections.forEach((sec) => {
      next[sec.id] = !allExpanded;
    });
    setExpandedSections(next);
  };

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponCode.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned === 'CODLY20') {
      setAppliedCoupon('CODLY20');
      showToast(t('Coupon CODLY20 applied — 20% off!', 'تم تفعيل كوبون CODLY20 بخصم 20%!'));
    } else {
      setAppliedCoupon(null);
      showToast(t('Try coupon code CODLY20 for 20% off.', 'جرّب الكوبون CODLY20 للحصول على خصم 20%.'));
    }
  };

  const handleWishlist = () => {
    const list = readWishlist();
    const next = list.includes(courseKey) ? list.filter((i) => i !== courseKey) : [...list, courseKey];
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage error
    }
    const saved = next.includes(courseKey);
    setWishlisted(saved);
    showToast(saved ? t('Saved to your course wishlist!', 'تم حفظ الدورة في قائمتك!') : t('Removed from saved courses.', 'تمت الإزالة من المحفوظات.'));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(t('Course link copied to clipboard!', 'تم نسخ رابط الدورة بنجاح!'));
    } catch {
      showToast(t('Share link ready in your address bar.', 'رابط الدورة جاهز للمشاركة من شريط العنوان.'));
    }
  };

  const scrollToSection = (id: 'overview' | 'curriculum' | 'instructor' | 'reviews') => {
    setActiveAnchor(id);
    const el = document.getElementById(`cd-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getLessonIcon = (type: string) => {
    if (type === 'CODING') return <Code2 size={15} />;
    if (type === 'PROJECT') return <Layers size={15} />;
    return <PlayCircle size={15} />;
  };

  const firstVideoLesson =
    sections.flatMap((s: any) => s.lessons || []).find((l: any) => l.videoUrl) ||
    sections[0]?.lessons?.[0] ||
    null;

  return (
    <div className="nat-course-shell">
      <div className="container">
        <div className="nat-course-grid-3">
          {/* 1. Start Column: Course Content Accordion */}
          <aside className="nat-panel nat-content-rail nat-course-sidebar-left" aria-label={t('Course content', 'محتوى الدورة')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h3 className="nat-content-rail-title" style={{ margin: 0 }}>{t('Course content', 'محتوى الدورة')}</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>
                {sections.length} {t('Chapters', 'أبواب')} · {sections.reduce((acc, s) => acc + (s.lessons?.length || 0), 0)} {t('Lessons', 'دروس')}
              </span>
            </div>

            {sections.some((sec) => extractTermFromTitle(sec.titleEn, sec.titleAr) !== null) && (() => {
              const schoolTerm = getActiveSchoolTerm();
              return (
                <>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.45rem 0.65rem',
                      marginBottom: '0.6rem',
                      borderRadius: '10px',
                      background: 'rgba(32, 43, 112, 0.06)',
                      border: '1px solid rgba(32, 43, 112, 0.14)',
                      fontSize: '0.73rem',
                      fontWeight: 600,
                      color: '#202B70',
                    }}
                  >
                    <Lock size={13} style={{ flexShrink: 0 }} />
                    <span>
                      {schoolTerm.activeTerm === 1
                        ? t('Active: Term 1 · Term 2 locked until Feb 7', 'المفعل: الترم الأول · الترم الثاني مغلق حتى 7 فبراير')
                        : t('Active: Term 2 · Term 1 is now closed', 'المفعل: الترم الثاني · الترم الأول مغلق الآن')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
                    {([
                      { id: 'all', en: 'All Terms', ar: 'كل الترمين' },
                      { id: 1, en: 'Term 1', ar: 'الترم الأول' },
                      { id: 2, en: 'Term 2', ar: 'الترم الثاني' },
                    ] as const).map((tab) => {
                      const isActive = selectedTerm === tab.id;
                      const isTabLocked = tab.id === schoolTerm.lockedTerm;
                      return (
                        <button
                          key={String(tab.id)}
                          type="button"
                          onClick={() => setSelectedTerm(tab.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.28rem',
                            padding: '0.32rem 0.68rem',
                            borderRadius: '999px',
                            border: isActive ? '1px solid #202B70' : '1px solid #E5E8F0',
                            background: isActive ? '#202B70' : '#F7F8FC',
                            color: isActive ? '#FFFFFF' : isTabLocked ? '#8A92A8' : '#4E5773',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {isTabLocked && <Lock size={11} />}
                          {lang === 'ar' ? tab.ar : tab.en}
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}

            <div>
              {sections
                .filter((sec) => {
                  if (selectedTerm === 'all') return true;
                  const term = extractTermFromTitle(sec.titleEn, sec.titleAr);
                  return term === null || term === selectedTerm;
                })
                .map((sec, secIdx) => {
                  const isOpen = Boolean(expandedSections[sec.id]);
                  const lessons = sec.lessons ?? [];
                  const secTerm = extractTermFromTitle(sec.titleEn, sec.titleAr);
                  const schoolTerm = getActiveSchoolTerm();
                  const isTermLocked = secTerm !== null && secTerm === schoolTerm.lockedTerm;
                  const rawTitle = lang === 'ar' ? sec.titleAr || sec.titleEn : sec.titleEn || sec.titleAr;
                  const cleanTitle = stripTermPrefix(rawTitle);
                  return (
                    <div key={sec.id} style={isTermLocked ? { opacity: 0.72 } : undefined}>
                      <button
                        type="button"
                        className="nat-sec-btn"
                        aria-expanded={isOpen}
                        onClick={() => toggleSection(sec.id)}
                      >
                        <span style={{ display: 'grid', gap: '0.2rem', textAlign: 'start' }}>
                          {secTerm && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                width: 'fit-content',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                padding: '0.1rem 0.45rem',
                                borderRadius: '999px',
                                background: isTermLocked
                                  ? 'rgba(100, 116, 139, 0.14)'
                                  : secTerm === 1
                                  ? 'rgba(32, 43, 112, 0.1)'
                                  : 'rgba(247, 147, 30, 0.14)',
                                color: isTermLocked ? '#64748B' : secTerm === 1 ? '#202B70' : '#C26606',
                              }}
                            >
                              {isTermLocked && <Lock size={10} />}
                              {secTerm === 1 ? t('Term 1', 'الترم الأول') : t('Term 2', 'الترم الثاني')}
                              {isTermLocked ? ` · ${t('Locked', 'مغلق')}` : ''}
                            </span>
                          )}
                          <span>{cleanTitle}</span>
                          <span style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--muted)' }}>
                            {lessons.length} {t('lessons', 'دروس')}
                          </span>
                        </span>
                        <ChevronDown size={16} style={{ flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
                      </button>
                      {isOpen && (
                        <div className="nat-sec-lessons">
                          {lessons.map((les: Record<string, any>, lesIdx: number) => {
                            const canPreview = !isTermLocked && (Boolean(les.isFreePreview) || (secIdx === 0 && lesIdx === 0));
                            const mins = les.durationMin || Math.max(1, Math.round(Number(les.durationSeconds || 900) / 60));
                            return (
                              <button
                                key={les.id}
                                type="button"
                                className="nat-sec-lesson-item"
                                onClick={() => {
                                  if (isTermLocked) {
                                    showToast(
                                      secTerm === 2
                                        ? t('Term 2 is locked until the second school term begins (Feb 7).', 'الترم الثاني مغلق حالياً حتى بداية الترم الثاني بالمدارس (7 فبراير).')
                                        : t('Term 1 is closed because Term 2 has already started.', 'الترم الأول مغلق حالياً لأن الترم الثاني قد بدأ.')
                                    );
                                    return;
                                  }
                                  if (canPreview) {
                                    setPreviewLesson(les);
                                    setPreviewOpen(true);
                                  } else {
                                    showToast(t('Enroll in this course to unlock all lessons.', 'سجّل في الدورة لفتح جميع الدروس.'));
                                  }
                                }}
                              >
                                {isTermLocked ? (
                                  <Lock size={14} color="#64748B" style={{ flexShrink: 0 }} />
                                ) : (
                                  <PlayCircle size={15} color="#202B70" style={{ flexShrink: 0 }} />
                                )}
                                <span style={{ flex: 1, textAlign: 'start' }}>
                                  {lang === 'ar' ? les.titleAr || les.titleEn : les.titleEn || les.titleAr}
                                </span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--muted)', flexShrink: 0 }}>
                                  {mins} {t('m', 'د')}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </aside>

          {/* 2. Center Column: Hero Video + Title + 4 Stat Cards + Tabs */}
          <main style={{ minWidth: 0 }}>
            <div
              className="nat-video-hero"
              role="button"
              tabIndex={0}
              onClick={() => {
                setPreviewLesson(course.promoVideoUrl ? null : firstVideoLesson);
                setPreviewOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPreviewLesson(course.promoVideoUrl ? null : firstVideoLesson);
                  setPreviewOpen(true);
                }
              }}
            >
              {course.thumbnailUrl ? (
                <img
                  src={course.thumbnailUrl}
                  alt={title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <CourseThumbnailArt theme={meta.coverTheme} />
              )}
              <div className="nat-video-hero-play">
                <span className="nat-play-circle">
                  <Play size={26} fill="currentColor" />
                </span>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {badgeInfo && <span className="nat-badge nat-badge-orange">{badgeInfo.text}</span>}
                {course.category && <span className="nat-badge">{lang === 'ar' ? course.category.nameAr : course.category.nameEn}</span>}
              </div>
              <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.85rem', color: 'var(--text)' }}>{title}</h1>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '1rem', lineHeight: 1.6 }}>{subtitle || description}</p>
            </div>

            {/* 4 Stat Cards */}
            <div className="nat-stat-strip">
              <div className="nat-stat-box">
                <Star size={18} color="#F7931E" />
                <div>
                  <small>{t('Ratings', 'التقييمات')}</small>
                  <strong>{meta.reviewCount > 0 && meta.rating !== null ? `${meta.rating.toFixed(1)} (${meta.reviewCount})` : t('New', 'جديد')}</strong>
                </div>
              </div>
              <div className="nat-stat-box">
                <Layers size={18} color="#202B70" />
                <div>
                  <small>{t('Level', 'المستوى')}</small>
                  <strong>{getLevelLabel(course.level, lang)}</strong>
                </div>
              </div>
              <div className="nat-stat-box">
                <Users size={18} color="#202B70" />
                <div>
                  <small>{t('Students', 'الطلاب')}</small>
                  <strong>{formatEnrolledCount(meta.enrolledCount, lang)} {t('Enrolled', 'مسجل')}</strong>
                </div>
              </div>
              <div className="nat-stat-box">
                <Clock size={18} color="#202B70" />
                <div>
                  <small>{t('Durations', 'المدة')}</small>
                  <strong>{meta.durationHours}h ({totalLessons} {t('Lessons', 'درس')})</strong>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="nat-tabs-bar" role="tablist">
              {(
                [
                  { id: 'overview', en: 'Overview', ar: 'نظرة عامة' },
                  { id: 'reviews', en: `Reviews (${meta.reviewCount})`, ar: `التقييمات (${meta.reviewCount})` },
                  { id: 'author', en: 'Teacher', ar: 'المعلم' },
                  { id: 'faq', en: 'FAQ', ar: 'الأسئلة الشائعة' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`nat-tab-btn${activeTab === tab.id ? ' is-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {lang === 'ar' ? tab.ar : tab.en}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="nat-panel" style={{ padding: '1.5rem' }}>
                <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>{t('About this course', 'عن هذه الدورة')}</h2>
                <p style={{ color: 'var(--text)', lineHeight: 1.75 }}>{description}</p>
                {outcomes.length > 0 && (
                  <>
                    <h3 style={{ marginTop: '1.25rem', fontSize: '1.05rem' }}>{t("What you'll learn", 'ماذا ستتعلم')}</h3>
                    <div className="cd-outcomes-grid">
                      {outcomes.map((outcome) => (
                        <div key={outcome} className="cd-outcome-item">
                          <CheckCircle2 size={17} className="cd-outcome-icon" />
                          <span>{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="nat-panel" style={{ padding: '1.5rem' }}>
                <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>{t('Learner Reviews', 'تقييمات الطلاب')}</h2>
                {!isPreviewOnly && user && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!reviewComment.trim() || reviewMutation.isPending) return;
                      reviewMutation.mutate({ rating: reviewRating, comment: reviewComment.trim() });
                    }}
                    style={{ display: 'grid', gap: '0.65rem', marginBottom: '1.25rem' }}
                  >
                    <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setReviewRating(star)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                          <Star size={18} fill={star <= reviewRating ? '#F7931E' : 'none'} color={star <= reviewRating ? '#F7931E' : '#94A3B8'} />
                        </button>
                      ))}
                    </div>
                    <textarea className="textarea" rows={2} required placeholder={t('Share your experience...', 'شارك رأيك في الدورة...')} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} />
                    <button type="submit" className="btn btn-primary lp-btn-sm" style={{ justifySelf: 'start' }} disabled={reviewMutation.isPending}>
                      {t('Submit Review', 'إرسال التقييم')}
                    </button>
                  </form>
                )}
                {realReviews.length === 0 ? (
                  <p style={{ color: 'var(--muted)' }}>{t('No reviews yet.', 'لا توجد تقييمات بعد.')}</p>
                ) : (
                  <div className="cd-reviews-list">
                    {realReviews.map((rev: any) => (
                      <article key={rev.id} className="cd-review-item">
                        <div className="cd-review-top">
                          <strong>{rev.user?.profile?.displayName || rev.user?.email || t('Student', 'طالب')}</strong>
                          <span>{rev.rating} ★</span>
                        </div>
                        {rev.comment && <p>{rev.comment}</p>}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'author' && (
              <div className="nat-panel" style={{ padding: '1.5rem' }}>
                <div className="cd-instructor-box">
                  <div className="cd-instructor-avatar-lg" style={{ background: instructorInfo.gradient }}>
                    {instructorInitials}
                  </div>
                  <div className="cd-instructor-details">
                    <h3>{instructorName}</h3>
                    <div className="cd-instructor-headline">{lang === 'ar' ? instructorInfo.roleAr : instructorInfo.roleEn}</div>
                    <p>{lang === 'ar' ? instructorInfo.bioAr : instructorInfo.bioEn}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="nat-panel" style={{ padding: '1.5rem', display: 'grid', gap: '0.85rem' }}>
                <div>
                  <strong>{t('How do I access the lessons after enrolling?', 'كيف أصل للدروس بعد الاشتراك؟')}</strong>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)' }}>{t('You immediately unlock the Student Course Player with video chapters, notes, and quizzes.', 'تفتح لك شاشة التعلم مباشرة مع الفيديوهات والمرفقات والملاحظات والاختبارات.')}</p>
                </div>
                <div>
                  <strong>{t('Can I ask the teacher if I do not understand a concept?', 'هل يمكنني سؤال المعلم عند عدم فهم جزئية؟')}</strong>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)' }}>{t('Yes, inside the Course Player you can message the teacher and track weak concepts.', 'نعم، داخل شاشة التعلم يمكنك مراسلة المعلم وتتبع المفاهيم التي تحتاج مراجعة.')}</p>
                </div>
              </div>
            )}
          </main>

          {/* 3. End Column: Sticky Purchase & Coupon Card */}
          <aside className="nat-panel nat-buy-card" aria-label={t('Course enrollment', 'التسجيل في الدورة')}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--muted)' }}>
              {t('Full course', 'الدورة كاملة')}
            </span>
            <div className="nat-buy-price-row">
              {isFree ? (
                <span className="nat-buy-price">{t('Free', 'مجاني')}</span>
              ) : (
                <div>
                  <span className="nat-buy-price">{formatCoursePrice(finalPrice, lang)}</span>
                  {originalPrice > finalPrice && (
                    <del style={{ display: 'block', color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {formatCoursePrice(originalPrice, lang)}
                    </del>
                  )}
                </div>
              )}
              {pctSaved > 0 && <span className="nat-discount-pill">{pctSaved}% {t('OFF', 'خصم')}</span>}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={enrollMutation.isPending || isPreviewOnly}
                onClick={() => enrollMutation.mutate()}
              >
                {enrollMutation.isPending
                  ? t('Processing...', 'جاري المعالجة...')
                  : isFree
                  ? t('Enroll Free', 'سجّل مجاناً')
                  : t('Enroll Now', 'اشترك الآن')}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                aria-label={t('Save course', 'حفظ الدورة')}
                onClick={handleWishlist}
              >
                <Heart size={16} fill={wishlisted ? '#F7931E' : 'none'} color={wishlisted ? '#F7931E' : 'currentColor'} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%', marginBottom: '0.85rem' }}
              onClick={() => {
                setPreviewLesson(course.promoVideoUrl ? null : firstVideoLesson);
                setPreviewOpen(true);
              }}
            >
              {t('Watch Free Preview', 'مشاهدة معاينة مجانية')}
            </button>

            <div className="cd-guarantee" style={{ marginBottom: '1rem' }}>
              <ShieldCheck size={16} />
              <span>{t('14-day money-back guarantee', 'ضمان استرداد خلال 14 يوماً')}</span>
            </div>

            <div className="cd-includes" style={{ marginTop: 0 }}>
              <h4>{t('This course includes', 'تشمل هذه الدورة')}</h4>
              <ul>
                <li><Clock size={15} /><span>{meta.durationHours} {t('hours on-demand video', 'ساعة من الدروس المرئية')}</span></li>
                <li><FileCode2 size={15} /><span>{t('Assignments & Exam Practice', 'واجبات وتدريبات امتحانية')}</span></li>
                <li><Layers size={15} /><span>{t('Downloadable resources', 'مرفقات وملخصات للتحميل')}</span></li>
                <li><InfinityIcon size={15} /><span>{t('Full access on Mobile & Desktop', 'وصول كامل عبر الموبايل والكمبيوتر')}</span></li>
                <li><Award size={15} /><span>{t('Certificate of completion', 'شهادة إتمام معتمدة')}</span></li>
              </ul>
            </div>

            {!isFree && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <strong style={{ display: 'block', fontSize: '0.88rem', marginBottom: '0.5rem' }}>{t('Coupon', 'كود الخصم')}</strong>
                <form className="cd-coupon-form" style={{ margin: 0 }} onSubmit={handleApplyCoupon}>
                  <input
                    className="input"
                    placeholder={t('Enter Coupon', 'أدخل الكوبون')}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary">{t('Apply', 'تطبيق')}</button>
                </form>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Related Courses */}
      <section className="cd-related-section">
        <div className="courses-container">
          <div className="home-v2-section-head">
            <div>
              <span className="home-v2-eyebrow">{t('KEEP EXPLORING', 'واصل الاستكشاف')}</span>
              <h2>{t('Related Courses You Might Like', 'دورات ذات صلة قد تهمك')}</h2>
            </div>
            <Link to="/courses" className="btn btn-outline">
              {t('Browse All Courses', 'عرض جميع الدورات')} <ArrowRight size={15} />
            </Link>
          </div>
          <div className="home-courses-grid">
            {relatedCourses.map((rel) => (
              <CourseCard key={rel.id} course={rel} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive Free Lesson Preview Modal */}
      {previewOpen && (() => {
        const activePreviewLesson =
          previewLesson ||
          (course.promoVideoUrl ? null : sections.flatMap((s: any) => s.lessons || []).find((l: any) => l.videoUrl) || sections[0]?.lessons?.[0]) ||
          null;
        const videoSrc: string = previewLesson?.videoUrl || course.promoVideoUrl || activePreviewLesson?.videoUrl || '';
        const ytMatch = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(videoSrc);
        return (
        <div className="cd-modal-backdrop" role="dialog" aria-modal="true" aria-label={t('Course Lesson Preview', 'معاينة درس من الدورة')} onClick={() => { setPreviewOpen(false); setPreviewLesson(null); }}>
          <div className="cd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cd-modal-head">
              <div>
                <span className="badge badge-mint">{t('FREE LESSON PREVIEW', 'معاينة مجانية للدرس')}</span>
                <h3>{title}</h3>
              </div>
              <button type="button" className="cd-modal-close" onClick={() => { setPreviewOpen(false); setPreviewLesson(null); }} aria-label={t('Close preview', 'إغلاق المعاينة')}>
                <X size={18} />
              </button>
            </div>

            <div className="cd-modal-body">
              <p className="cd-modal-desc">
                {activePreviewLesson
                  ? `${t('Lesson:', 'الدرس:')} ${lang === 'ar' ? activePreviewLesson.titleAr || activePreviewLesson.titleEn : activePreviewLesson.titleEn || activePreviewLesson.titleAr}`
                  : subtitle}
              </p>

              {videoSrc && (
                <div style={{ marginBottom: '1rem', borderRadius: '12px', overflow: 'hidden', background: '#050814' }}>
                  {ytMatch ? (
                    <iframe
                      title={activePreviewLesson?.titleEn || 'Course Preview Video'}
                      src={`https://www.youtube.com/embed/${ytMatch[1]}`}
                      style={{ width: '100%', height: '320px', border: 'none', display: 'block' }}
                      allowFullScreen
                    />
                  ) : (
                    <video
                      controls
                      controlsList="nodownload"
                      style={{ width: '100%', maxHeight: '340px', display: 'block' }}
                      src={videoSrc}
                    />
                  )}
                </div>
              )}

              <div className="cd-modal-study-preview">
                <div className="cd-modal-study-heading">
                  <BookOpen size={17} />
                  <strong>{t('What you will study', 'ماذا ستدرس')}</strong>
                </div>
                <p>{t('A preview of the topics and practice included in this course.', 'نظرة على الموضوعات والتدريبات التي يتضمنها هذا المقرر.')}</p>
                <ol>
                  {(fallbackContent?.sections ?? sections).slice(0, 3).map((section) => (
                    <li key={section.id}>
                      {lang === 'ar' ? section.titleAr || section.titleEn : section.titleEn || section.titleAr}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="cd-modal-foot">
              <Link to="/courses" className="btn btn-outline" onClick={() => { setPreviewOpen(false); setPreviewLesson(null); }}>
                {t('Explore More Courses', 'استكشف المزيد من الدورات')}
              </Link>
              <button type="button" className="btn btn-primary" onClick={() => { setPreviewOpen(false); setPreviewLesson(null); }}>
                {t('Done Previewing', 'إغلاق المعاينة')}
              </button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
};
