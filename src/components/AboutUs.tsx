import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Instagram, Send } from 'lucide-react';

export const AboutUs = () => {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-soft-pink rounded-full -translate-y-1/2 translate-x-1/3 blur-[100px] opacity-50" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-strawberry/10 rounded-full translate-y-1/3 -translate-x-1/3 blur-[80px]" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <span className="text-strawberry font-bold text-xs uppercase tracking-[0.3em] mb-4 block">Biz Haqimizda</span>
              <h2 className="text-4xl md:text-5xl font-serif mb-6 leading-tight">
                Tabiiy Ta'm va <br/>
                <span className="text-strawberry italic">Mehr Bilan</span> <br/>
                Tayyorlangan
              </h2>
              <p className="text-chocolate/70 text-lg leading-relaxed mb-6">
                Qulupnay.uz – bu shunchaki qandolatxonasi emas, balki shirin xotiralar maskani. Biz Namangan bo'ylab eng sara, tabiiy va halol mahsulotlardan tayyorlangan premium tortlarni sizga taqdim etamiz.
              </p>
              <p className="text-chocolate/70 text-lg leading-relaxed">
                Har bir buyurtma ustalarimizning alohida mehri bilan yopiladi. Sizning quvonchli kunlaringizni yanada shirinroq qilish – bizning asosiy maqsadimiz!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-chocolate/10">
              <div>
                <div className="text-4xl font-serif font-bold text-strawberry mb-2">5+</div>
                <div className="text-sm font-bold text-chocolate/60 uppercase tracking-widest">Yillik Tajriba</div>
              </div>
              <div>
                <div className="text-4xl font-serif font-bold text-strawberry mb-2">10k+</div>
                <div className="text-sm font-bold text-chocolate/60 uppercase tracking-widest">Xursand Mijozlar</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <a href="#" className="flex items-center gap-2 px-6 py-3 bg-cream rounded-full text-chocolate hover:bg-strawberry hover:text-white transition-colors duration-300 font-medium">
                <Instagram size={18} /> @qulupnay.uz
              </a>
              <a href="#" className="flex items-center gap-2 px-6 py-3 bg-cream rounded-full text-chocolate hover:bg-strawberry hover:text-white transition-colors duration-300 font-medium">
                <Send size={18} /> Telegram Orqali
              </a>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative rounded-[40px] overflow-hidden shadow-2xl aspect-[4/5] lg:aspect-square">
              <img 
                src="https://images.pexels.com/photos/1028714/pexels-photo-1028714.jpeg?auto=compress&cs=tinysrgb&w=1000" 
                alt="Bizning jamoa" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>

            {/* Floating Contact Card */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="absolute -bottom-8 -left-8 md:-left-12 bg-white p-6 md:p-8 rounded-[32px] shadow-xl max-w-[280px]"
            >
              <h4 className="font-serif font-bold text-xl mb-4 text-chocolate">Biz Bilan Bog'lanish</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-chocolate/70">
                  <MapPin className="text-strawberry shrink-0 mt-1" size={18} />
                  <span className="text-sm leading-tight">Namangan shahar, Bobur shox ko'chasi, 25-uy</span>
                </div>
                <div className="flex items-center gap-3 text-chocolate/70">
                  <Phone className="text-strawberry shrink-0" size={18} />
                  <span className="text-sm font-bold">+998 90 123 45 67</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
