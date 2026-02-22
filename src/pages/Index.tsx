import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getDoctorById, getPlatformSettings } from '@/services/firebaseService';
import { getFeaturedDoctors } from '@/services/featuredDoctorsService';
import { getFeaturedArticles } from '@/services/articleService';
import DoctorCard from '@/components/DoctorCard';
import ArticleCard from '@/components/ArticleCard';
import Layout from '@/components/Layout';
import AdvancedSearchBar from '@/components/AdvancedSearchBar';
import { UserCheck, Calendar, ShieldCheck, Star, Award, HeartHandshake, BookOpen, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Index = () => {
  const { t, language } = useLanguage();

  const [featuredDoctors, setFeaturedDoctors] = useState<any[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroImages, setHeroImages] = useState<(string | { url: string; link: string })[]>([
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1920&q=80', // Medical hero
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920&q=80', // Medical team
    'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1920&q=80', // Doctor consultation
  ]);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredList, settings, articles] = await Promise.all([
          getFeaturedDoctors(),
          getPlatformSettings().catch(err => {
            console.warn('Could not fetch platform settings:', err);
            return null; // Return null if settings fetch fails
          }),
          getFeaturedArticles(3).catch(err => {
            console.warn('Could not fetch featured articles:', err);
            return [];
          }),
        ]);

        // Fetch full doctor details for each featured doctor
        const doctorsPromises = featuredList.map(featured =>
          getDoctorById(featured.doctorId)
        );
        const doctorsData = await Promise.all(doctorsPromises);

        // Filter out null values and maintain order
        setFeaturedDoctors(doctorsData.filter(doc => doc !== null));
        setFeaturedArticles(articles);

        if (settings?.heroImages && settings.heroImages.length > 0) {
          setHeroImages(settings.heroImages);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (heroImages.length > 1) {
      const timer = setInterval(() => {
        setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [heroImages]);

  const stats = [
    { icon: HeartHandshake, title: t('home.step1Title'), desc: t('home.step1Desc'), color: 'text-rose-500', bg: 'bg-rose-50' },
    { icon: ShieldCheck, title: t('home.step2Title'), desc: t('home.step2Desc'), color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { icon: Award, title: t('home.step3Title'), desc: t('home.step3Desc'), color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ];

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
      {/* Hero Section - Modern Gradient Design */}
      <section className="relative min-h-[85vh] md:min-h-[700px] flex items-center overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        {/* Background Images Slider with Enhanced Overlay */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroIndex}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute inset-0 w-full h-full"
            >
              {(() => {
                const hero = heroImages[currentHeroIndex];
                const url = typeof hero === 'string' ? hero : hero.url;
                const targetLink = typeof hero === 'string' ? null : hero.link;

                const content = (
                  <div
                    className="w-full h-full bg-cover bg-center md:bg-center"
                    style={{
                      backgroundImage: `url(${url})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center center'
                    }}
                  >
                    {/* Enhanced gradient with decorative patterns */}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/75 to-white/90 md:bg-gradient-to-r md:from-white/95 md:via-white/80 md:to-transparent rtl:md:bg-gradient-to-l" />
                    
                    {/* Decorative circles */}
                    <div className="absolute top-20 right-20 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl"></div>
                  </div>
                );

                if (targetLink) {
                  return targetLink.startsWith('http') ? (
                    <a href={targetLink} target="_blank" rel="noopener noreferrer" className="block w-full h-full cursor-pointer">
                      {content}
                    </a>
                  ) : (
                    <Link to={targetLink} className="block w-full h-full cursor-pointer">
                      {content}
                    </Link>
                  );
                }

                return content;
              })()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="container mx-auto px-4 relative z-10 pt-20 md:pt-0">
          <div className="max-w-3xl text-center md:text-start mx-auto md:mx-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-6 md:space-y-8"
            >
              {/* Enhanced title with gradient */}
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent leading-[1.2] md:leading-[1.1] tracking-tight">
                {t('home.heroTitle')}
              </h1>

              {/* Enhanced subtitle */}
              <p className="text-lg sm:text-xl md:text-2xl text-slate-600 leading-relaxed max-w-xl mx-auto md:mx-0 font-semibold">
                {t('home.heroSubtitle')}
              </p>

              {/* Advanced Search Bar with enhanced shadow */}
              <div className="mt-8 md:mt-12">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl blur opacity-20"></div>
                  <div className="relative">
                    <AdvancedSearchBar />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Slider Indicators */}
        {heroImages.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {heroImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentHeroIndex(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentHeroIndex 
                    ? 'w-8 bg-blue-600' 
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Featured Doctors Section - Enhanced Design */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-white via-blue-50/30 to-purple-50/30 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-30">
          <div className="absolute top-20 right-10 w-72 h-72 bg-blue-300/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-3 md:px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <h2 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent tracking-tight">
                {t('home.featuredDoctors')}
              </h2>
              <p className="text-slate-600 text-base md:text-lg leading-relaxed font-medium">
                {t('home.featuredDoctorsDesc')}
              </p>
            </motion.div>
          </div>

          {/* Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredDoctors.length > 0 ? (
              featuredDoctors.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group"
                >
                  <div className="relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
                    <div className="relative">
                      <DoctorCard doctor={doc} />
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <div className="max-w-md mx-auto bg-white rounded-3xl border-2 border-dashed border-slate-200 p-12">
                  <Calendar className="mx-auto mb-6 text-slate-300" size={48} />
                  <p className="text-lg font-semibold text-slate-400">{t('home.noFeaturedDoctors')}</p>
                </div>
              </div>
            )}
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12 md:mt-16"
          >
            <Link 
              to="/doctors" 
              className="inline-flex items-center justify-center px-8 md:px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-base md:text-lg font-bold hover:shadow-2xl hover:shadow-blue-500/50 transition-all active:scale-95 hover:-translate-y-1"
            >
              {t('nav.findDoctors')}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Articles Section */}
      {featuredArticles.length > 0 && (
        <section className="py-16 md:py-24 bg-gradient-to-br from-white via-purple-50/30 to-blue-50/30 relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 left-0 w-full h-full opacity-30">
            <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300/20 rounded-full blur-3xl"></div>
          </div>

          <div className="container mx-auto px-3 md:px-4 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="space-y-4"
              >
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                    <BookOpen size={24} className="text-white" />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent tracking-tight">
                    {language === 'ar' ? 'أهم المقالات الطبية' : 'Featured Medical Articles'}
                  </h2>
                </div>
                <p className="text-slate-600 text-base md:text-lg leading-relaxed font-medium">
                  {language === 'ar' ? 'اكتشف أحدث المقالات الطبية والنصائح الصحية من خبرائنا' : 'Discover the latest medical articles and health tips from our experts'}
                </p>
              </motion.div>
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArticles.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group"
                >
                  <div className="relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
                    <div className="relative">
                      <ArticleCard article={article} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* View All Articles Button */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mt-12 md:mt-16"
            >
              <Link 
                to="/articles" 
                className="inline-flex items-center justify-center gap-2 px-8 md:px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-base md:text-lg font-bold hover:shadow-2xl hover:shadow-orange-500/50 transition-all active:scale-95 hover:-translate-y-1"
              >
                {language === 'ar' ? 'عرض جميع المقالات' : 'View All Articles'}
                <ArrowRight size={20} className={language === 'ar' ? 'rotate-180' : ''} />
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* Value Propositions / How it works - Enhanced Modern Design */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-slate-50 via-white to-blue-50 overflow-hidden relative">
        {/* Decorative background */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-1/4 left-10 w-64 h-64 bg-blue-300/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-10 w-80 h-80 bg-purple-300/30 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16 md:mb-24"
          >
            <h2 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-6">
              {t('home.howItWorks')}
            </h2>
            <div className="h-1.5 w-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
            {/* Background decorative line - Hidden on mobile */}
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-200 to-transparent -translate-y-1/2 z-0" />

            {stats.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                className="relative z-10"
              >
                <div className="relative group">
                  {/* Glow effect on hover */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
                  
                  {/* Card */}
                  <div className="relative p-8 md:p-10 rounded-3xl bg-white border-2 border-slate-100 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-2 text-center">
                    {/* Number badge */}
                    <div className="absolute -top-4 -right-4 w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-black text-xl shadow-lg">
                      {i + 1}
                    </div>

                    {/* Icon */}
                    <div className={`w-20 h-20 md:w-24 md:h-24 rounded-3xl ${step.bg} flex items-center justify-center mx-auto mb-6 md:mb-8 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg`}>
                      <step.icon size={40} className={`md:w-12 md:h-12 ${step.color}`} />
                    </div>

                    {/* Title */}
                    <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-4">{step.title}</h3>
                    
                    {/* Divider */}
                    <div className={`h-1 w-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4`}></div>
                    
                    {/* Description */}
                    <p className="text-base text-slate-600 leading-relaxed font-medium">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
