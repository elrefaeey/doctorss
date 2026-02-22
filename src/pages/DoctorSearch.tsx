import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getAllDoctors, getSpecializations } from '@/services/firebaseService';
import DoctorCard from '@/components/DoctorCard';
import Layout from '@/components/Layout';
import BackButton from '@/components/BackButton';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';

const DoctorSearch = () => {
  const { t, language } = useLanguage();
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('');
  const [selectedGovernorate, setSelectedGovernorate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Read URL parameters on mount
  useEffect(() => {
    const queryParam = searchParams.get('q') || '';
    const specParam = searchParams.get('specialization') || '';
    const govParam = searchParams.get('governorate') || '';
    
    setSearchQuery(queryParam);
    setSelectedSpec(specParam);
    setSelectedGovernorate(govParam);
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorsData, specializationsData] = await Promise.all([
          getAllDoctors(),
          getSpecializations(),
        ]);
        setDoctors(doctorsData);
        setSpecializations(specializationsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update suggestions when search query changes
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      const matches = doctors.filter(d => {
        const nameAr = (d.nameAr || '').toLowerCase();
        const nameEn = (d.displayName || d.name || '').toLowerCase();
        return nameAr.includes(q) || nameEn.includes(q);
      }).slice(0, 5); // Limit to 5 suggestions
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, doctors]);

  const filtered = doctors.filter(d => {
    // Filter by specialization
    if (selectedSpec) {
      const docSpec = d.specialization || d.specializationNameAr;
      const selectedSpecObj = specializations.find(s => s.key === selectedSpec);
      
      if (selectedSpecObj) {
        // Check if doctor's specialization matches the selected one (by key or nameAr)
        const matches = docSpec === selectedSpecObj.key || 
                       docSpec === selectedSpecObj.nameAr ||
                       d.specializationNameAr === selectedSpecObj.nameAr;
        if (!matches) return false;
      }
    }
    
    // Filter by governorate
    if (selectedGovernorate) {
      const docGov = d.governorate || '';
      if (docGov !== selectedGovernorate) return false;
    }
    
    // Filter by search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const nameAr = (d.nameAr || '').toLowerCase();
      const nameEn = (d.displayName || d.name || '').toLowerCase();
      const spec = (d.specialization || '').toLowerCase();
      const bio = (d.bio || '').toLowerCase();
      
      return (
        nameAr.includes(q) ||
        nameEn.includes(q) ||
        spec.includes(q) ||
        bio.includes(q)
      );
    }
    return true;
  });

  const handleSuggestionClick = (doctor: any) => {
    const name = language === 'ar' ? (doctor.nameAr || doctor.displayName) : (doctor.name || doctor.displayName);
    setSearchQuery(name);
    setShowSuggestions(false);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">{t('common.loading')}</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
        <div className="container mx-auto px-4 py-6 md:py-8">
          {/* Back Button */}
          <div className="mb-6">
            <BackButton variant="minimal" />
          </div>
          
          {/* Search Header - Modern Design */}
          <div className="mb-8">
            <div className="mb-6">
              <h1 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-2">
                {t('doctor.searchDoctors')}
              </h1>
              <p className="text-slate-600 text-sm md:text-base font-medium">
                {language === 'ar' ? 'ابحث عن أفضل الأطباء في تخصصك' : 'Find the best doctors in your specialty'}
              </p>
            </div>
            
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <div className="relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20"></div>
                  <div className="relative flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-xl transition-all">
                    <Search size={20} className="text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                      placeholder={t('home.searchPlaceholder')}
                      className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => { setSearchQuery(''); setShowSuggestions(false); }}
                        className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <X size={18} className="text-slate-400" />
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Autocomplete Suggestions */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border-2 border-slate-200 shadow-2xl z-50 overflow-hidden">
                    {suggestions.map((doctor) => {
                      const name = language === 'ar' ? (doctor.nameAr || doctor.displayName) : (doctor.name || doctor.displayName);
                      const spec = doctor.specialization || doctor.specializationNameAr;
                      return (
                        <button
                          key={doctor.id}
                          onClick={() => handleSuggestionClick(doctor)}
                          className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0 flex items-center gap-3"
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-sm font-bold text-blue-600 flex-shrink-0">
                            {doctor.photoURL ? (
                              <img src={doctor.photoURL} alt={name} className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <>{name.charAt(0)}</>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-slate-900 truncate">{name}</div>
                            <div className="text-xs text-slate-500 truncate">{spec}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden px-4 py-3 rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-xl transition-all flex items-center gap-2 text-sm font-bold"
              >
                <SlidersHorizontal size={18} />
                {t('common.filter')}
              </button>
            </div>
          </div>

          <div className="flex gap-6 md:gap-8">
            {/* Sidebar Filters - Compact Mobile Design */}
            <aside className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-72 shrink-0`}>
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-4 md:p-6 shadow-lg space-y-4 md:space-y-6 md:sticky md:top-24">
                <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100">
                  <h3 className="font-black text-base md:text-lg text-slate-900">{t('common.filter')}</h3>
                  <button
                    onClick={() => { setSelectedSpec(''); setSelectedGovernorate(''); }}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline"
                  >
                    {language === 'ar' ? 'مسح' : 'Clear'}
                  </button>
                </div>

                {/* Specialization */}
                {specializations.length > 0 && (
                  <div>
                    <h4 className="text-xs md:text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
                      {t('doctor.specialization')}
                    </h4>
                    <div className="space-y-1 max-h-48 md:max-h-64 overflow-y-auto pr-2">
                      <button
                        onClick={() => setSelectedSpec('')}
                        className={`block w-full text-start px-2.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${!selectedSpec ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-50'}`}
                      >
                        {language === 'ar' ? 'الكل' : 'All'}
                      </button>
                      {specializations.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedSpec(s.key)}
                          className={`block w-full text-start px-2.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${selectedSpec === s.key ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-50'}`}
                        >
                          {language === 'ar' ? s.nameAr : s.nameEn}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Governorate Filter */}
                <div>
                  <h4 className="text-xs md:text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div>
                    {language === 'ar' ? 'المحافظة' : 'Governorate'}
                  </h4>
                  <div className="space-y-1 max-h-48 md:max-h-64 overflow-y-auto pr-2">
                    <button
                      onClick={() => setSelectedGovernorate('')}
                      className={`block w-full text-start px-2.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${!selectedGovernorate ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {language === 'ar' ? 'الكل' : 'All'}
                    </button>
                    {[
                      { ar: 'القاهرة', en: 'Cairo' },
                      { ar: 'الجيزة', en: 'Giza' },
                      { ar: 'الإسكندرية', en: 'Alexandria' },
                      { ar: 'الدقهلية', en: 'Dakahlia' },
                      { ar: 'الشرقية', en: 'Sharqia' },
                      { ar: 'القليوبية', en: 'Qalyubia' },
                      { ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
                      { ar: 'الغربية', en: 'Gharbia' },
                      { ar: 'المنوفية', en: 'Monufia' },
                      { ar: 'البحيرة', en: 'Beheira' },
                      { ar: 'الإسماعيلية', en: 'Ismailia' },
                      { ar: 'بورسعيد', en: 'Port Said' },
                      { ar: 'السويس', en: 'Suez' },
                      { ar: 'دمياط', en: 'Damietta' },
                      { ar: 'الفيوم', en: 'Fayoum' },
                      { ar: 'بني سويف', en: 'Beni Suef' },
                      { ar: 'المنيا', en: 'Minya' },
                      { ar: 'أسيوط', en: 'Asyut' },
                      { ar: 'سوهاج', en: 'Sohag' },
                      { ar: 'قنا', en: 'Qena' },
                      { ar: 'أسوان', en: 'Aswan' },
                      { ar: 'الأقصر', en: 'Luxor' },
                      { ar: 'البحر الأحمر', en: 'Red Sea' },
                      { ar: 'الوادي الجديد', en: 'New Valley' },
                      { ar: 'مطروح', en: 'Matrouh' },
                      { ar: 'شمال سيناء', en: 'North Sinai' },
                      { ar: 'جنوب سيناء', en: 'South Sinai' }
                    ].map(gov => (
                      <button
                        key={gov.ar}
                        onClick={() => setSelectedGovernorate(gov.ar)}
                        className={`block w-full text-start px-2.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${selectedGovernorate === gov.ar ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-50'}`}
                      >
                        {language === 'ar' ? gov.ar : gov.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

          {/* Results */}
          <div className="flex-1">
            <div className="mb-6">
            </div>
            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filtered.map((doc, i) => (
                  <motion.div 
                    key={doc.id} 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                  >
                    <DoctorCard doctor={doc} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="max-w-md mx-auto bg-white rounded-3xl border-2 border-dashed border-slate-200 p-12">
                  <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6">
                    <Search size={32} className="text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
                  </h3>
                  <p className="text-slate-500 text-sm">
                    {language === 'ar' ? 'جرب تغيير معايير البحث' : 'Try changing your search criteria'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </Layout>
  );
};

export default DoctorSearch;
