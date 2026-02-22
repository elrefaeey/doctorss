import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  increment,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface Article {
  id?: string;
  titleAr: string;
  titleEn: string;
  contentAr: string;
  contentEn: string;
  excerptAr: string;
  excerptEn: string;
  coverImage: string;
  specializationKey: string;
  specializationNameAr?: string;
  specializationNameEn?: string;
  specializationIcon?: string;
  doctorId?: string;
  doctorName?: string;
  doctorNameAr?: string;
  doctorSpecialization?: string;
  isFeatured: boolean;
  views: number;
  createdAt: any;
  updatedAt: any;
  publishedAt?: any;
  status: 'draft' | 'published';
}

const ARTICLES_COLLECTION = 'articles';

// Create new article
export const createArticle = async (articleData: Omit<Article, 'id' | 'views' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    // Ensure isFeatured has a default value
    const cleanData = {
      ...articleData,
      isFeatured: articleData.isFeatured ?? false,
      views: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      publishedAt: articleData.status === 'published' ? serverTimestamp() : null
    };
    
    const docRef = await addDoc(collection(db, ARTICLES_COLLECTION), cleanData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating article:', error);
    throw error;
  }
};

// Update article
export const updateArticle = async (articleId: string, articleData: Partial<Article>): Promise<void> => {
  try {
    const articleRef = doc(db, ARTICLES_COLLECTION, articleId);
    
    // Build clean data object - only include fields that have actual values
    const cleanData: any = {};
    
    // Process each field - be very strict about what we include
    Object.entries(articleData).forEach(([key, value]) => {
      // Skip undefined and null
      if (value === undefined || value === null) {
        return;
      }
      
      // For strings, skip empty strings
      if (typeof value === 'string' && value.trim() === '') {
        return;
      }
      
      // Include the value
      cleanData[key] = value;
    });
    
    // Ensure required fields are present and valid
    if ('isFeatured' in articleData) {
      cleanData.isFeatured = Boolean(articleData.isFeatured);
    }
    
    if ('status' in articleData && articleData.status) {
      cleanData.status = articleData.status;
    }
    
    // Always add updatedAt
    cleanData.updatedAt = serverTimestamp();
    
    // Add or update publishedAt if status is published
    if (cleanData.status === 'published') {
      // Get current article to check if it already has publishedAt
      const currentArticle = await getDoc(articleRef);
      const currentData = currentArticle.data();
      
      // Only set publishedAt if it doesn't exist yet
      if (!currentData?.publishedAt) {
        cleanData.publishedAt = serverTimestamp();
      }
    }
    
    console.log('🔄 Updating article:', articleId);
    console.log('📦 Data to update:', Object.keys(cleanData));
    
    await updateDoc(articleRef, cleanData);
    
    console.log('✅ Article updated successfully');
  } catch (error: any) {
    console.error('❌ Firebase Error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    throw error;
  }
};

// Delete article
export const deleteArticle = async (articleId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, ARTICLES_COLLECTION, articleId));
  } catch (error) {
    console.error('Error deleting article:', error);
    throw error;
  }
};

// Get article by ID
export const getArticleById = async (articleId: string): Promise<Article | null> => {
  try {
    const articleDoc = await getDoc(doc(db, ARTICLES_COLLECTION, articleId));
    if (articleDoc.exists()) {
      return { id: articleDoc.id, ...articleDoc.data() } as Article;
    }
    return null;
  } catch (error) {
    console.error('Error getting article:', error);
    throw error;
  }
};

// Get all published articles
export const getAllArticles = async (): Promise<Article[]> => {
  try {
    // Try with publishedAt first (for new articles)
    let q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc')
    );
    
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
    } catch (indexError: any) {
      // If index doesn't exist, fall back to simpler query
      console.log('Using fallback query without orderBy');
      q = query(
        collection(db, ARTICLES_COLLECTION),
        where('status', '==', 'published')
      );
      const snapshot = await getDocs(q);
      const articles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
      
      // Sort in memory by publishedAt or createdAt
      return articles.sort((a, b) => {
        const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
        const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
        return bTime - aTime;
      });
    }
  } catch (error) {
    console.error('Error getting articles:', error);
    throw error;
  }
};

// Get all articles (for admin)
export const getAllArticlesAdmin = async (): Promise<Article[]> => {
  try {
    const q = query(
      collection(db, ARTICLES_COLLECTION),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
  } catch (error) {
    console.error('Error getting articles:', error);
    throw error;
  }
};

// Get featured articles
export const getFeaturedArticles = async (limitCount: number = 3): Promise<Article[]> => {
  try {
    // First try to get featured articles
    const featuredQuery = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      where('isFeatured', '==', true)
    );
    const featuredSnapshot = await getDocs(featuredQuery);
    
    if (featuredSnapshot.docs.length > 0) {
      const articles = featuredSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
      return articles
        .sort((a, b) => {
          const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
          const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
          return bTime - aTime;
        })
        .slice(0, limitCount);
    }
    
    // If no featured articles, get latest published articles
    const allQuery = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published')
    );
    const allSnapshot = await getDocs(allQuery);
    const articles = allSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
    
    return articles
      .sort((a, b) => {
        const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
        const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
        return bTime - aTime;
      })
      .slice(0, limitCount);
  } catch (error) {
    console.error('Error getting featured articles:', error);
    return []; // Return empty array instead of throwing
  }
};



// Get articles by specialization
export const getArticlesBySpecialization = async (specializationKey: string): Promise<Article[]> => {
  try {
    // Simple query without orderBy
    const q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      where('specializationKey', '==', specializationKey)
    );
    const snapshot = await getDocs(q);
    const articles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
    
    // Sort in memory
    return articles.sort((a, b) => {
      const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
      const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
      return bTime - aTime;
    });
  } catch (error) {
    console.error('Error getting articles by specialization:', error);
    throw error;
  }
};

// Get articles by doctor
export const getArticlesByDoctor = async (doctorId: string): Promise<Article[]> => {
  try {
    // Simple query without orderBy
    const q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      where('doctorId', '==', doctorId)
    );
    const snapshot = await getDocs(q);
    const articles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article));
    
    // Sort in memory
    return articles.sort((a, b) => {
      const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
      const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
      return bTime - aTime;
    });
  } catch (error) {
    console.error('Error getting articles by doctor:', error);
    throw error;
  }
};

// Get similar articles (by specialization)
export const getSimilarArticles = async (
  articleId: string, 
  specializationKey: string,
  limitCount: number = 3
): Promise<Article[]> => {
  try {
    // Get articles from same specialization (simple query)
    let q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      where('specializationKey', '==', specializationKey)
    );
    
    let snapshot = await getDocs(q);
    let articles = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Article))
      .filter(article => article.id !== articleId);
    
    // Sort in memory
    articles.sort((a, b) => {
      const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
      const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
      return bTime - aTime;
    });
    
    // Limit results
    articles = articles.slice(0, limitCount);

    // If not enough, get latest articles
    if (articles.length < limitCount) {
      q = query(
        collection(db, ARTICLES_COLLECTION),
        where('status', '==', 'published')
      );
      
      snapshot = await getDocs(q);
      const latestArticles = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Article))
        .filter(article => article.id !== articleId && !articles.find(a => a.id === article.id));
      
      // Sort latest articles
      latestArticles.sort((a, b) => {
        const aTime = a.publishedAt?.seconds || a.createdAt?.seconds || 0;
        const bTime = b.publishedAt?.seconds || b.createdAt?.seconds || 0;
        return bTime - aTime;
      });
      
      articles = [...articles, ...latestArticles];
    }

    return articles.slice(0, limitCount);
  } catch (error) {
    console.error('Error getting similar articles:', error);
    throw error;
  }
};

// Increment article views
export const incrementArticleViews = async (articleId: string): Promise<void> => {
  try {
    const articleRef = doc(db, ARTICLES_COLLECTION, articleId);
    await updateDoc(articleRef, {
      views: increment(1)
    });
  } catch (error) {
    console.error('Error incrementing views:', error);
    throw error;
  }
};

// Search articles
export const searchArticles = async (searchTerm: string, language: 'ar' | 'en'): Promise<Article[]> => {
  try {
    const allArticles = await getAllArticles();
    const searchLower = searchTerm.toLowerCase();
    
    return allArticles.filter(article => {
      const title = language === 'ar' ? article.titleAr : article.titleEn;
      const excerpt = language === 'ar' ? article.excerptAr : article.excerptEn;
      const content = language === 'ar' ? article.contentAr : article.contentEn;
      
      return (
        title.toLowerCase().includes(searchLower) ||
        excerpt.toLowerCase().includes(searchLower) ||
        content.toLowerCase().includes(searchLower)
      );
    });
  } catch (error) {
    console.error('Error searching articles:', error);
    throw error;
  }
};
