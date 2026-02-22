import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Edit2, Trash2, Plus, 
  Calendar, Package,
  X, Award, BadgeCheck, Eye
} from 'lucide-react';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '@/config/firebase';

interface PricingOption {
  duration: number; // in days
  durationLabel: string; // "شهر واحد", "6 شهور", "سنة"
  price: number;
}

interface SubscriptionPlan {
  id: string;
  nameAr: string;
  nameEn: string;
  color: string;
  featuresAr?: string[]; // ميزات الباقة بالعربي
  featuresEn?: string[]; // ميزات الباقة بالإنجليزي
  pricingOptions: PricingOption[];
  badgeType: 'none' | 'blue' | 'gold'; // نوع التوثيق
  status: 'active' | 'inactive';
  createdAt?: any;
  updatedAt?: any;
}

const SubscriptionPlansNew = () => {
  const { language } = useLanguage();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState<Partial<SubscriptionPlan>>({
    nameAr: '',
    nameEn: '',
    color: '#ec4899',
    featuresAr: [],
    featuresEn: [],
    pricingOptions: [],
    badgeType: 'none',
    status: 'active',
  });

  // Temporary pricing option being added
  const [tempPricing, setTempPricing] = useState({
    duration: 30,
    durationLabel: '',
    price: 0
  });

  // Temporary feature being added
  const [tempFeatureAr, setTempFeatureAr] = useState('');
  const [tempFeatureEn, setTempFeatureEn] = useState('');

  const durationOptions = [
    { value: 30, labelAr: 'شهر واحد', labelEn: '1 Month' },
    { value: 180, labelAr: '6 شهور', labelEn: '6 Months' },
    { value: 365, labelAr: 'سنة', labelEn: '1 Year' },
  ];

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'subscriptionPlansNew'));
      const plansData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SubscriptionPlan[];
      
      setPlans(plansData);
    } catch (error) {
      console.error('Error loading plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPricingOption = () => {
    if (tempPricing.price <= 0) {
      alert(language === 'ar' ? 'الرجاء إدخال سعر صحيح' : 'Please enter a valid price');
      return;
    }

    const selectedDuration = durationOptions.find(d => d.value === tempPricing.duration);
    if (!selectedDuration) return;

    const newOption: PricingOption = {
      duration: tempPricing.duration,
      durationLabel: language === 'ar' ? selectedDuration.labelAr : selectedDuration.labelEn,
      price: tempPricing.price
    };

    setFormData({
      ...formData,
      pricingOptions: [...(formData.pricingOptions || []), newOption]
    });

    // Reset temp pricing
    setTempPricing({
      duration: 30,
      durationLabel: '',
      price: 0
    });
  };

  const handleRemovePricingOption = (index: number) => {
    const updated = [...(formData.pricingOptions || [])];
    updated.splice(index, 1);
    setFormData({ ...formData, pricingOptions: updated });
  };

  // Feature management functions
  const handleAddFeature = () => {
    if (!tempFeatureAr.trim() || !tempFeatureEn.trim()) {
      alert(language === 'ar' ? 'الرجاء إدخال الميزة بالعربي والإنجليزي' : 'Please enter feature in both languages');
      return;
    }

    setFormData({
      ...formData,
      featuresAr: [...(formData.featuresAr || []), tempFeatureAr.trim()],
      featuresEn: [...(formData.featuresEn || []), tempFeatureEn.trim()]
    });

    setTempFeatureAr('');
    setTempFeatureEn('');
  };

  const handleRemoveFeature = (index: number) => {
    const updatedAr = [...(formData.featuresAr || [])];
    const updatedEn = [...(formData.featuresEn || [])];
    updatedAr.splice(index, 1);
    updatedEn.splice(index, 1);
    setFormData({ ...formData, featuresAr: updatedAr, featuresEn: updatedEn });
  };

  const handleSave = async () => {
    try {
      if (!formData.nameAr || !formData.nameEn) {
        alert(language === 'ar' ? 'الرجاء إدخال اسم الخطة بالعربي والإنجليزي' : 'Please enter plan name in both languages');
        return;
      }

      if (!formData.pricingOptions || formData.pricingOptions.length === 0) {
        alert(language === 'ar' ? 'الرجاء إضافة خيار سعر واحد على الأقل' : 'Please add at least one pricing option');
        return;
      }

      const planData = {
        nameAr: formData.nameAr,
        nameEn: formData.nameEn,
        color: formData.color || '#ec4899',
        featuresAr: formData.featuresAr || [],
        featuresEn: formData.featuresEn || [],
        pricingOptions: formData.pricingOptions,
        badgeType: formData.badgeType || 'none',
        status: formData.status || 'active',
        updatedAt: serverTimestamp(),
      };

      if (editingPlan) {
        await updateDoc(doc(db, 'subscriptionPlansNew', editingPlan.id), planData);
        alert(language === 'ar' ? 'تم تحديث الخطة بنجاح' : 'Plan updated successfully');
      } else {
        await addDoc(collection(db, 'subscriptionPlansNew'), {
          ...planData,
          createdAt: serverTimestamp(),
        });
        alert(language === 'ar' ? 'تم إضافة الخطة بنجاح' : 'Plan added successfully');
      }

      resetForm();
      loadPlans();
    } catch (error: any) {
      alert((language === 'ar' ? 'حدث خطأ: ' : 'Error: ') + error.message);
    }
  };

  const handleDelete = async (planId: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه الخطة؟' : 'Are you sure you want to delete this plan?')) return;

    try {
      await deleteDoc(doc(db, 'subscriptionPlansNew', planId));
      alert(language === 'ar' ? 'تم حذف الخطة بنجاح' : 'Plan deleted successfully');
      loadPlans();
    } catch (error: any) {
      alert((language === 'ar' ? 'حدث خطأ: ' : 'Error: ') + error.message);
    }
  };

  const handleEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setFormData(plan);
    setIsAddingNew(false);
  };

  const resetForm = () => {
    setEditingPlan(null);
    setIsAddingNew(false);
    setFormData({
      nameAr: '',
      nameEn: '',
      color: '#ec4899',
      featuresAr: [],
      featuresEn: [],
      pricingOptions: [],
      badgeType: 'none',
      status: 'active',
    });
    setTempPricing({
      duration: 30,
      durationLabel: '',
      price: 0
    });
  };

  const getBadgeIcon = (badgeType: string) => {
    if (badgeType === 'blue') return <BadgeCheck className="text-blue-500" size={24} />;
    if (badgeType === 'gold') return <Award className="text-yellow-500" size={24} />;
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4 md:p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Modern Header with Gradient */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-3xl p-6 md:p-8 mb-6 shadow-2xl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center">
              <Package className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white">
                {language === 'ar' ? 'إدارة خطط الاشتراك' : 'Manage Subscription Plans'}
              </h1>
              <p className="text-white/80 text-sm font-medium mt-1">
                {language === 'ar' ? 'إنشاء وإدارة خطط الاشتراك للأطباء' : 'Create and manage subscription plans for doctors'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsAddingNew(true);
              setEditingPlan(null);
              resetForm();
            }}
            className="px-5 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl active:scale-95"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">{language === 'ar' ? 'إنشاء خطة جديدة' : 'Create New Plan'}</span>
            <span className="sm:hidden">{language === 'ar' ? 'جديد' : 'New'}</span>
          </button>
        </div>
      </div>

      {/* Edit/Add Form */}
      <AnimatePresence>
        {(editingPlan || isAddingNew) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-8 shadow-xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">
                {editingPlan 
                  ? (language === 'ar' ? 'تعديل الخطة' : 'Edit Plan')
                  : (language === 'ar' ? 'إنشاء خطة جديدة' : 'Create New Plan')
                }
              </h3>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              {/* 1️⃣ اسم الخطة */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {language === 'ar' ? 'اسم الخطة (عربي)' : 'Plan Name (Arabic)'} *
                  </label>
                  <input
                    type="text"
                    value={formData.nameAr}
                    onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                    placeholder={language === 'ar' ? 'مثال: توثيق ذهبي' : 'Example: Gold Verification'}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {language === 'ar' ? 'اسم الخطة (إنجليزي)' : 'Plan Name (English)'} *
                  </label>
                  <input
                    type="text"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                    placeholder="Gold Verification"
                  />
                </div>
              </div>

              {/* 2️⃣ لون الخطة */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {language === 'ar' ? 'لون الخطة' : 'Plan Color'}
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-20 h-12 rounded-lg border-2 border-slate-200 cursor-pointer"
                  />
                  <div className="flex-1 px-4 py-3 rounded-lg border-2 border-slate-200 bg-slate-50 font-mono">
                    {formData.color}
                  </div>
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold transition-colors flex items-center gap-2"
                  >
                    <Eye size={18} />
                    {language === 'ar' ? 'معاينة' : 'Preview'}
                  </button>
                </div>
              </div>

              {/* 3️⃣ خيارات المدة والسعر */}
              <div className="border-2 border-slate-200 rounded-xl p-6">
                <h4 className="text-lg font-bold mb-4">
                  {language === 'ar' ? 'خيارات المدة والسعر' : 'Duration & Price Options'}
                </h4>

                {/* Add New Pricing Option */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      {language === 'ar' ? 'المدة' : 'Duration'}
                    </label>
                    <select
                      value={tempPricing.duration}
                      onChange={(e) => setTempPricing({ ...tempPricing, duration: Number(e.target.value) })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                    >
                      {durationOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {language === 'ar' ? opt.labelAr : opt.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      {language === 'ar' ? 'السعر (جنيه)' : 'Price (EGP)'}
                    </label>
                    <input
                      type="number"
                      value={tempPricing.price}
                      onChange={(e) => setTempPricing({ ...tempPricing, price: Number(e.target.value) })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder="500"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={handleAddPricingOption}
                      className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={18} />
                      {language === 'ar' ? 'إضافة خيار' : 'Add Option'}
                    </button>
                  </div>
                </div>

                {/* Display Added Options */}
                {formData.pricingOptions && formData.pricingOptions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-600 mb-2">
                      {language === 'ar' ? 'الخيارات المضافة:' : 'Added Options:'}
                    </p>
                    {formData.pricingOptions.map((option, index) => (
                      <div key={index} className="flex items-center justify-between bg-slate-50 p-4 rounded-lg">
                        <div className="flex items-center gap-4">
                          <Calendar size={18} className="text-slate-400" />
                          <span className="font-medium">{option.durationLabel}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-bold text-green-600">{option.price} {language === 'ar' ? 'ج' : 'EGP'}</span>
                        </div>
                        <button
                          onClick={() => handleRemovePricingOption(index)}
                          className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3.5️⃣ ميزات الباقة */}
              <div className="border-2 border-slate-200 rounded-xl p-6">
                <h4 className="text-lg font-bold mb-4">
                  {language === 'ar' ? 'ميزات الباقة' : 'Plan Features'}
                </h4>

                {/* Add New Feature */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      {language === 'ar' ? 'الميزة (عربي)' : 'Feature (Arabic)'}
                    </label>
                    <input
                      type="text"
                      value={tempFeatureAr}
                      onChange={(e) => setTempFeatureAr(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder={language === 'ar' ? 'مثال: ظهور في نتائج البحث الأولى' : 'Example: Appear in top search results'}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddFeature()}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      {language === 'ar' ? 'الميزة (إنجليزي)' : 'Feature (English)'}
                    </label>
                    <input
                      type="text"
                      value={tempFeatureEn}
                      onChange={(e) => setTempFeatureEn(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder="Appear in top search results"
                      onKeyPress={(e) => e.key === 'Enter' && handleAddFeature()}
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddFeature}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 mb-4"
                >
                  <Plus size={18} />
                  {language === 'ar' ? 'إضافة ميزة' : 'Add Feature'}
                </button>

                {/* Display Added Features */}
                {formData.featuresAr && formData.featuresAr.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-600 mb-2">
                      {language === 'ar' ? 'الميزات المضافة:' : 'Added Features:'}
                    </p>
                    {formData.featuresAr.map((featureAr, index) => (
                      <div key={index} className="flex items-start justify-between bg-slate-50 p-4 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-start gap-2 mb-1" dir="rtl">
                            <span className="font-medium text-slate-900">{featureAr}</span>
                            <BadgeCheck size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
                          </div>
                          <div className="flex items-start gap-2 text-sm text-slate-600" dir="ltr">
                            <BadgeCheck size={16} className="text-green-500 mt-0.5 flex-shrink-0 opacity-50" />
                            <span>{formData.featuresEn?.[index]}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFeature(index)}
                          className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors flex-shrink-0"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4️⃣ نوع التوثيق */}
              <div className="border-2 border-slate-200 rounded-xl p-6">
                <h4 className="text-lg font-bold mb-4">
                  {language === 'ar' ? 'نوع التوثيق' : 'Verification Type'}
                </h4>

                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                    <input
                      type="radio"
                      name="badgeType"
                      value="none"
                      checked={formData.badgeType === 'none'}
                      onChange={(e) => setFormData({ ...formData, badgeType: e.target.value as any })}
                      className="w-5 h-5"
                    />
                    <span className="font-medium">{language === 'ar' ? 'بدون توثيق' : 'No Verification'}</span>
                  </label>

                  <label className="flex items-center gap-3 p-4 border-2 border-blue-200 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors">
                    <input
                      type="radio"
                      name="badgeType"
                      value="blue"
                      checked={formData.badgeType === 'blue'}
                      onChange={(e) => setFormData({ ...formData, badgeType: e.target.value as any })}
                      className="w-5 h-5"
                    />
                    <BadgeCheck className="text-blue-500" size={24} />
                    <span className="font-medium">{language === 'ar' ? '🔵 شارة التوثيق الزرقاء (توثيق قياسي)' : '🔵 Blue Verification Badge (Standard)'}</span>
                  </label>

                  <label className="flex items-center gap-3 p-4 border-2 border-yellow-200 rounded-lg cursor-pointer hover:bg-yellow-50 transition-colors">
                    <input
                      type="radio"
                      name="badgeType"
                      value="gold"
                      checked={formData.badgeType === 'gold'}
                      onChange={(e) => setFormData({ ...formData, badgeType: e.target.value as any })}
                      className="w-5 h-5"
                    />
                    <Award className="text-yellow-500" size={24} />
                    <span className="font-medium">{language === 'ar' ? '🟡 شارة التوثيق الذهبية (توثيق مميز)' : '🟡 Gold Verification Badge (Premium)'}</span>
                  </label>
                </div>
              </div>

              {/* Preview Card */}
              {showPreview && formData.nameAr && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border-2 border-slate-200 rounded-xl p-6 bg-slate-50"
                >
                  <h4 className="text-lg font-bold mb-4">
                    {language === 'ar' ? 'معاينة الكارت' : 'Card Preview'}
                  </h4>
                  <div 
                    className="rounded-2xl p-6 text-white shadow-xl"
                    style={{ backgroundColor: formData.color }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {getBadgeIcon(formData.badgeType || 'none')}
                        <span className="text-sm font-bold">
                          {formData.badgeType === 'blue' && (language === 'ar' ? 'توثيق قياسي' : 'Standard')}
                          {formData.badgeType === 'gold' && (language === 'ar' ? 'توثيق مميز' : 'Premium')}
                        </span>
                      </div>
                      <span className="text-xs bg-white/20 px-3 py-1 rounded-full">new</span>
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{language === 'ar' ? formData.nameAr : formData.nameEn}</h3>
                    {formData.pricingOptions && formData.pricingOptions.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-sm opacity-90">{language === 'ar' ? 'خيارات الأسعار' : 'Pricing Options'}</p>
                        {formData.pricingOptions.map((opt, i) => (
                          <div key={i} className="flex items-center justify-between bg-white/10 p-3 rounded-lg">
                            <span className="text-sm">{opt.durationLabel}</span>
                            <span className="font-bold">{opt.price} {language === 'ar' ? 'ج' : 'EGP'}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-6 border-t-2 border-slate-200">
                <button
                  onClick={resetForm}
                  className="px-6 py-3 rounded-lg border-2 border-slate-300 hover:bg-slate-50 transition-colors font-bold"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  onClick={handleSave}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all shadow-lg"
                >
                  {language === 'ar' ? 'حفظ' : 'Save'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 group"
          >
            {/* Gradient Background */}
            <div 
              className="absolute inset-0 opacity-90"
              style={{ 
                background: `linear-gradient(135deg, ${plan.color} 0%, ${plan.color}dd 100%)`
              }}
            />
            
            {/* Decorative Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl"></div>
            </div>

            {/* Content */}
            <div className="relative z-10 p-6 text-white">
              {/* Header with Actions */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-2">
                  {getBadgeIcon(plan.badgeType)}
                  <span className="text-xs bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full font-bold">
                    new
                  </span>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(plan)}
                    className="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm flex items-center justify-center transition-all active:scale-95"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(plan.id)}
                    className="w-9 h-9 rounded-xl bg-red-500/30 hover:bg-red-500/50 backdrop-blur-sm flex items-center justify-center transition-all active:scale-95"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Plan Name */}
              <h3 className="text-3xl font-black mb-6 drop-shadow-lg">
                {language === 'ar' ? plan.nameAr : plan.nameEn}
              </h3>

              {/* Pricing Options */}
              <div className="space-y-3 mb-6">
                <p className="text-sm opacity-90 font-bold mb-3">
                  {language === 'ar' ? 'خيارات الأسعار' : 'Pricing Options'}
                </p>
                {plan.pricingOptions.map((option, i) => (
                  <div 
                    key={i} 
                    className="flex items-center justify-between bg-white/15 backdrop-blur-md p-4 rounded-xl border border-white/20 hover:bg-white/20 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                        <Calendar size={16} />
                      </div>
                      <span className="font-medium">{option.durationLabel}</span>
                    </div>
                    <span className="font-black text-lg">
                      {option.price} {language === 'ar' ? 'ج' : 'EGP'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Badge Type Label */}
              <div className="pt-4 border-t border-white/20">
                <div className="flex items-center gap-2">
                  {plan.badgeType === 'blue' && (
                    <>
                      <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                      <span className="text-sm font-medium">
                        {language === 'ar' ? 'توثيق قياسي' : 'Standard Verification'}
                      </span>
                    </>
                  )}
                  {plan.badgeType === 'gold' && (
                    <>
                      <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></div>
                      <span className="text-sm font-medium">
                        {language === 'ar' ? 'توثيق مميز' : 'Premium Verification'}
                      </span>
                    </>
                  )}
                  {plan.badgeType === 'none' && (
                    <span className="text-sm font-medium opacity-75">
                      {language === 'ar' ? 'بدون توثيق' : 'No Verification'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {plans.length === 0 && !isAddingNew && (
        <div className="text-center py-20">
          <Package size={64} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            {language === 'ar' ? 'لا توجد خطط اشتراك' : 'No subscription plans yet'}
          </h3>
          <p className="text-slate-600 mb-6">
            {language === 'ar' ? 'ابدأ بإضافة خطة اشتراك جديدة' : 'Start by adding a new subscription plan'}
          </p>
          <button
            onClick={() => setIsAddingNew(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all inline-flex items-center gap-2 shadow-lg"
          >
            <Plus size={20} />
            {language === 'ar' ? 'إنشاء خطة جديدة' : 'Create New Plan'}
          </button>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPlansNew;
