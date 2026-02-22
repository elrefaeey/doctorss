import { useLanguage } from '@/contexts/LanguageContext';
import { Article } from '@/services/articleService';
import { Calendar, Eye, User, ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

interface ArticleCardProps {
  article: Article;
  featured?: boolean;
  showDoctorName?: boolean;
}

const ArticleCard = ({ article, featured = false, showDoctorName = true }: ArticleCardProps) => {
  const { language, t } = useLanguage();
  
  // Specialization translations
  const specializationTranslations: { [key: string]: string } = {
    'Ophthalmology': 'طب العيون',
    'Cardiology': 'أمراض القلب',
    'Dermatology': 'الأمراض الجلدية',
    'Pediatrics': 'طب الأطفال',
    'Orthopedics': 'جراحة العظام',
    'Neurology': 'طب الأعصاب',
    'Psychiatry': 'الطب النفسي',
    'General Surgery': 'الجراحة العامة',
    'Internal Medicine': 'الباطنة',
    'Obstetrics and Gynecology': 'النساء والتوليد',
    'ENT': 'الأنف والأذن والحنجرة',
    'Urology': 'المسالك البولية',
    'Dentistry': 'طب الأسنان',
    'Radiology': 'الأشعة',
    'Anesthesiology': 'التخدير',
    'Emergency Medicine': 'طب الطوارئ',
    'Family Medicine': 'طب الأسرة',
    'Oncology': 'الأورام',
    'Endocrinology': 'الغدد الصماء',
    'Rheumatology': 'أمراض الروماتيزم',
    'Nephrology': 'أمراض الكلى',
    'Pulmonology': 'أمراض الصدر',
    'Gastroenterology': 'الجهاز الهضمي',
    'Hematology': 'أمراض الدم',
    'Infectious Diseases': 'الأمراض المعدية',
    'Allergy and Immunology': 'الحساسية والمناعة',
    'Physical Medicine': 'الطب الطبيعي',
    'Plastic Surgery': 'جراحة التجميل',
    'Vascular Surgery': 'جراحة الأوعية الدموية',
    'Thoracic Surgery': 'جراحة الصدر'
  };
  
  const title = language === 'ar' ? article.titleAr : article.titleEn;
  const excerpt = language === 'ar' ? article.excerptAr : article.excerptEn;
  
  // Get specialization name with fallback translation
  let specializationName = language === 'ar' ? article.specializationNameAr : article.specializationNameEn;
  if (!specializationName && article.specializationNameEn) {
    specializationName = language === 'ar' 
      ? (specializationTranslations[article.specializationNameEn] || article.specializationNameEn)
      : article.specializationNameEn;
  }
  
  const doctorName = language === 'ar' ? (article.doctorNameAr || article.doctorName) : (article.doctorName || article.doctorNameAr);
  
  const publishedDate = article.publishedAt?.toDate ? article.publishedAt.toDate() : new Date();
  const formattedDate = format(publishedDate, 'dd MMM yyyy', { 
    locale: language === 'ar' ? ar : enUS 
  });

  if (featured) {
    return (
      <Link to={`/articles/${article.id}`}>
        <motion.div
          whileHover={{ y: -8, scale: 1.02 }}
          className="group relative bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border-2 border-blue-100/50 h-full backdrop-blur-sm"
        >
          {/* Animated Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Featured Badge */}
          <div className="absolute top-5 start-5 z-20">
            <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 text-white rounded-full text-sm font-bold shadow-lg animate-pulse">
              <Star size={18} fill="currentColor" className="animate-spin-slow" />
              <span className="uppercase tracking-wide">{t('articles.featured')}</span>
            </div>
          </div>

          {/* Cover Image with Overlay */}
          <div className="relative h-80 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10" />
            <img
              src={article.coverImage}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1"
            />
            
            {/* Floating Specialization Badge on Image */}
            {specializationName && (
              <div className="absolute bottom-5 start-5 z-20">
                <span className="inline-block px-5 py-2.5 bg-white/95 backdrop-blur-md text-blue-600 rounded-full text-base font-bold shadow-lg">
                  {specializationName}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="relative p-7 z-10">
            {/* Title */}
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-4 line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight">
              {title}
            </h3>

            {/* Excerpt */}
            <p className="text-slate-600 text-base md:text-lg mb-6 line-clamp-3 leading-relaxed">
              {excerpt}
            </p>

            {/* Meta Info */}
            <div className="flex items-center justify-between pt-5 border-t-2 border-slate-100">
              <div className="flex items-center gap-4 text-sm md:text-base text-slate-600">
                {showDoctorName && doctorName && (
                  <div className="flex items-center gap-2 font-medium">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <User size={18} className="text-white" />
                    </div>
                    <span>{doctorName}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-blue-500" />
                  <span>{formattedDate}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-sm md:text-base font-semibold text-slate-700">
                <Eye size={18} />
                <span>{article.views || 0}</span>
              </div>
            </div>

            {/* Read More Button */}
            <div className="mt-5">
              <div className="flex items-center justify-center gap-2 px-7 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-base group-hover:shadow-lg group-hover:scale-105 transition-all">
                <span>{t('articles.readMore')}</span>
                <ArrowRight size={20} className={`group-hover:translate-x-1 transition-transform ${language === 'ar' ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link to={`/articles/${article.id}`}>
      <motion.div
        whileHover={{ y: -8, scale: 1.02 }}
        className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-200 hover:border-blue-400 h-full flex flex-col"
      >
        {/* Cover Image with Overlay */}
        <div className="relative h-56 overflow-hidden">
          <img
            src={article.coverImage}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          
          {/* Specialization Badge */}
          {specializationName && (
            <div className="absolute top-4 end-4">
              <span className="inline-block px-4 py-2 bg-blue-600/90 backdrop-blur-sm text-white rounded-lg text-xs font-bold shadow-lg">
                {specializationName}
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-5 flex-1 flex flex-col">
          {/* Title */}
          <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug min-h-[3.5rem]">
            {title}
          </h3>

          {/* Excerpt */}
          <p className="text-slate-600 text-sm mb-4 line-clamp-3 leading-relaxed flex-1">
            {excerpt}
          </p>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            {/* Author & Views Row */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              {showDoctorName && doctorName && (
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <User size={14} className="text-white" />
                  </div>
                  <span className="font-medium text-slate-700 truncate max-w-[120px]">{doctorName}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Eye size={14} className="text-slate-400" />
                <span className="font-medium">{article.views || 0}</span>
              </div>
            </div>

            {/* Read More Button */}
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-bold text-sm group-hover:from-blue-700 group-hover:to-blue-800 transition-all shadow-md hover:shadow-lg">
              <span>{t('articles.readMore')}</span>
              <ArrowRight size={16} className={`transition-transform group-hover:translate-x-1 ${language === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default ArticleCard;
