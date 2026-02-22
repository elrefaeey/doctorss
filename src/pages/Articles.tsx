import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getAllArticles, Article } from '@/services/articleService';
import { getSpecializations } from '@/services/firebaseService';
import ArticleCard from '@/components/ArticleCard';
import Layout from '@/components/Layout';
import BackButton from '@/components/BackButton';
import { Search, SlidersHorizontal, X, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

const Articles = () => {
  const { t, language } = useLanguage();
  const [articles, setArticles] = useState<Article[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'mostViewed'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [articlesData, specializationsData] = await Promise.all([
        getAllArticles(),
        getSpecializations()
      ]);
      
      setArticles(articlesData);
      setSpecializations(specializationsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter(article => {
    // Filter by specialization
    if (selectedSpecialization && article.specializationKey !== selectedSpecialization) return false;
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const title = language === 'ar' ? article.titleAr : article.titleEn;
      const excerpt = language === 'ar' ? article.excerptAr : article.excerptEn;
      
      return title.toLowerCase().includes(query) || excerpt.toLowerCase().includes(query);
    }
    
    return true;
  });

  // Sort articles
  const sortedArticles = [...filteredArticles].sort((a, b) => {
    if (sortBy === 'newest') {
      return (b.publishedAt?.seconds || 0) - (a.publishedAt?.seconds || 0);
    } else if (sortBy === 'oldest') {
      return (a.publishedAt?.seconds || 0) - (b.publishedAt?.seconds || 0);
    } else {
      return (b.views || 0) - (a.views || 0);
    }
  });

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">{t('articles.loading')}</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 pb-20">
        <div className="container mx-auto px-4 py-8 max-w-[1600px]">
          {/* Back Button */}
          <div className="mb-6">
            <BackButton variant="minimal" />
          </div>

          {/* Enhanced Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-5 mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 flex items-center justify-center shadow-2xl shadow-blue-500/40">
                  <BookOpen size={36} className="text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-white" />
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-1">
                  {language === 'ar' ? 'المقالات الطبية' : 'Medical Articles'}
                </h1>
                <p className="text-slate-600 text-base font-medium">
                  {language === 'ar' ? 'جميع المقالات' : 'All Articles'}
                </p>
              </div>
            </div>

            {/* Enhanced Search Bar */}
            <div className="relative">
              <div className="flex items-center gap-4 px-6 py-4 rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-xl hover:border-blue-400 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/20 transition-all">
                <Search size={22} className="text-blue-500" />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'ابحث عن مقال طبي...' : 'Search for a medical article...'}
                  className="flex-1 bg-transparent text-base outline-none placeholder:text-slate-400 font-medium"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    <X size={20} className="text-slate-500" />
                  </button>
                )}
              </div>
              
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden mt-4 w-full px-5 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white flex items-center justify-center gap-2 text-sm font-bold shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all"
              >
                <SlidersHorizontal size={18} />
                {language === 'ar' ? 'الفلاتر' : 'Filters'}
              </button>
            </div>
          </motion.div>

          <div className="flex gap-6">
            {/* Sidebar Filters - Modern Design */}
            <aside className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-56 shrink-0`}>
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 space-y-6 sticky top-24 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-lg">{language === 'ar' ? 'الفلاتر' : 'Filters'}</h3>
                  <button
                    onClick={() => {
                      setSelectedSpecialization('');
                      setSortBy('newest');
                    }}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {language === 'ar' ? 'مسح' : 'Clear'}
                  </button>
                </div>

                {/* Sort By */}
                <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-3">{language === 'ar' ? 'ترتيب حسب' : 'Sort By'}</h4>
                  <div className="space-y-2">
                    {(['newest', 'oldest', 'mostViewed'] as const).map(sort => (
                      <button
                        key={sort}
                        onClick={() => setSortBy(sort)}
                        className={`block w-full text-start px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          sortBy === sort
                            ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {language === 'ar' 
                          ? (sort === 'newest' ? 'الأحدث' : sort === 'oldest' ? 'الأقدم' : 'الأكثر مشاهدة')
                          : (sort === 'newest' ? 'Newest' : sort === 'oldest' ? 'Oldest' : 'Most Viewed')
                        }
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specializations */}
                {specializations.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-slate-700 mb-3">
                      {language === 'ar' ? 'التخصص' : 'Specialization'}
                    </h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
                      <button
                        onClick={() => setSelectedSpecialization('')}
                        className={`block w-full text-start px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          !selectedSpecialization
                            ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {language === 'ar' ? 'الكل' : 'All'}
                      </button>
                      {specializations.map(spec => (
                        <button
                          key={spec.id}
                          onClick={() => setSelectedSpecialization(spec.key)}
                          className={`block w-full text-start px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            selectedSpecialization === spec.key
                              ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {language === 'ar' ? spec.nameAr : spec.nameEn}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* Articles Grid */}
            <div className="flex-1">
              <p className="text-sm text-slate-600 mb-5 font-medium">
                {sortedArticles.length} {language === 'ar' ? 'مقال' : 'articles'}
              </p>
              
              {sortedArticles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedArticles.map((article, i) => (
                    <motion.div
                      key={article.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <ArticleCard article={article} showDoctorName={false} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-6">
                    <BookOpen size={56} className="text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">
                    {language === 'ar' ? 'لا توجد مقالات' : 'No Articles'}
                  </h3>
                  <p className="text-slate-600">
                    {language === 'ar' ? 'لم يتم نشر أي مقالات بعد' : 'No articles have been published yet'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Articles;
