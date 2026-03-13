import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const HERO_IMAGES = [
  'https://cdnb.artstation.com/p/marketplace/presentation_assets/003/543/959/large/file.jpg?1710368634',
  'https://thumbs.dreamstime.com/b/emerald-green-luxury-cake-scene-k-hyper-realistic-ultra-detailed-international-cake-day-scene-showcasing-masterpiece-single-392380669.jpg',
  'https://img.freepik.com/premium-photo/homemade-chocolate-cake-decorated-with-caramel-decorations_186456-1297.jpg?semt=ais_hybrid&w=740&q=80',
  'https://img.freepik.com/premium-photo/red-velvet-summer-fruit-cake_109285-723.jpg?semt=ais_rp_progressive&w=740&q=80',
  'https://img.freepik.com/premium-photo/birthday-cake-clipart-hd-8k-wallpaper-stock-photographic-image_853645-34530.jpg?semt=ais_rp_progressive&w=740&q=80'
];

export const Hero = () => {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prevIdx) => (prevIdx + 1) % HERO_IMAGES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="relative h-screen min-h-[700px] w-full flex items-center overflow-hidden">
      {/* Background Image & Gradients */}
      <div className="absolute inset-0 z-0 bg-[#0B0F19]">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url('${HERO_IMAGES[currentIdx]}')` }}
          />
        </AnimatePresence>
        {/* Dark to transparent gradient for left-aligned text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent z-10" />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-6 w-full pt-16">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <h1 className="text-5xl md:text-7xl lg:text-[80px] font-bold text-white leading-[1.1] mb-6 font-sans tracking-tight">
            Eng Shirin Tanlov <br />
            <span className="text-strawberry">Qulupnay.uz</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 mb-12 font-light leading-relaxed max-w-xl">
            Har bir tortimizda mehr va yuqori sifatli mahsulotlar mujassam. 
            Sizning bayramingiz uchun maxsus tayyorlangan san'at asarlari, biz orqali.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <motion.div whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
              <Link to="/shop" className="w-full sm:w-auto px-8 py-4 bg-strawberry text-white font-bold rounded-xl hover:bg-strawberry/90 transition-all text-center flex items-center justify-center gap-2">
                Hoziroq Buyurtma
              </Link>
            </motion.div>
            <motion.div whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
              <Link to="/custom" className="w-full sm:w-auto px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all text-center flex items-center justify-center gap-2">
                O'z Tortingni Yarat <ArrowRight size={18} />
              </Link>
            </motion.div>
          </div>
        </motion.div>

      </div>
    </section>
  );
};
