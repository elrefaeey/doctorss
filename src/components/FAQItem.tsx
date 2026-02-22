import { ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

export const FAQItem = ({ question, answer, isOpen, onToggle }: Props) => {
  // Detect if text is Arabic
  const isArabic = /[\u0600-\u06FF]/.test(question);
  
  return (
    <div className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-blue-300 transition-all" dir={isArabic ? 'rtl' : 'ltr'}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-slate-50 transition-colors"
      >
        <span className="font-bold text-sm md:text-base text-slate-900 flex-1 px-4 text-start">
          {question}
        </span>
        <div className="flex-shrink-0">
          {isOpen ? (
            <ChevronUp className="text-blue-600" size={20} />
          ) : (
            <ChevronDown className="text-slate-400" size={20} />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-4 md:p-5 pt-0 text-sm md:text-base text-slate-700 leading-relaxed text-start">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
