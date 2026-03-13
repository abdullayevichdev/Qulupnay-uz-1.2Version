import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { Users, ShoppingCart, TrendingUp, Package, RefreshCw } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { TrendIndicator } from '../../components/TrendIndicator';
import { MOCK_ORDERS } from '../../data/orders';

const COLORS = ['#1A1A1A', '#666666', '#999999', '#CCCCCC', '#E5E5E5'];

export const DashboardOverview = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Simulate loading time to ensure data is fetched
    setTimeout(() => setIsLoading(false), 1000);

    return () => {
      unsubOrders();
      unsubUsers();
      unsubProducts();
    };
  }, []);

  // Calculate Total Revenue
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);

  // Calculate Sales by Category
  const categorySales: Record<string, number> = {};
  orders.forEach(order => {
    if (order.items) {
      order.items.forEach((item: any) => {
        const cat = item.category || 'Other';
        categorySales[cat] = (categorySales[cat] || 0) + (item.price * item.quantity);
      });
    }
  });

  const categoryData = Object.entries(categorySales).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5 categories

  // Calculate Weekly Revenue (Last 7 days)
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return {
      date: d,
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      sales: 0,
      orders: 0
    };
  });

  orders.forEach(order => {
    if (order.createdAt) {
      const orderDate = new Date(order.createdAt);
      orderDate.setHours(0, 0, 0, 0);
      
      const dayData = weeklyData.find(d => d.date.getTime() === orderDate.getTime());
      if (dayData) {
        dayData.sales += (order.total || 0);
        dayData.orders += 1;
      }
    }
  });

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return 100;
    return Math.round(((current - previous) / previous) * 100);
  };

  const revenueTrend = calculateTrend(weeklyData[6].sales, weeklyData[5].sales);
  const ordersTrend = calculateTrend(weeklyData[6].orders, weeklyData[5].orders);
  const usersTrend = 5; // Placeholder for now, as we don't have daily user data
  const productsTrend = 0; // Placeholder

  const syncMockData = async () => {
    if (window.confirm('Are you sure you want to sync mock orders to Firestore?')) {
      try {
        setIsLoading(true);
        for (const order of MOCK_ORDERS) {
          await addDoc(collection(db, 'orders'), order);
        }
        alert('Sync complete!');
      } catch (error) {
        console.error("Error syncing orders:", error);
        alert("Failed to sync orders.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-[#666666]">Loading dashboard data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-[#E5E5E5] shadow-sm mb-6">
        <div>
          <h2 className="text-2xl font-bold">Dashboard Overview</h2>
          <p className="text-sm text-[#666666]">Monitor your key metrics and sales trends</p>
        </div>
        <button 
          onClick={syncMockData}
          title="Sync Mock Orders Data"
          className="flex items-center justify-center p-2.5 bg-[#F7F7F9] text-[#666666] hover:text-[#1A1A1A] hover:bg-[#F0F0F0] rounded-xl transition-colors border border-transparent"
        >
          <RefreshCw size={20} />
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: `${totalRevenue.toLocaleString()} UZS`, icon: TrendingUp, trend: revenueTrend },
          { label: 'Total Orders', value: orders.length.toLocaleString(), icon: ShoppingCart, trend: ordersTrend },
          { label: 'Total Users', value: users.length.toLocaleString(), icon: Users, trend: usersTrend },
          { label: 'Active Products', value: products.length.toLocaleString(), icon: Package, trend: productsTrend },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-[#E5E5E5] shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#F7F7F9] flex items-center justify-center text-[#1A1A1A]">
                <stat.icon size={20} />
              </div>
              <TrendIndicator trend={stat.trend} />
            </div>
            <div className="text-[#666666] text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</div>
            <div className="text-2xl font-sans font-bold text-[#1A1A1A]">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E5E5E5] shadow-sm">
          <h3 className="text-lg font-bold mb-6">Weekly Revenue</h3>
          <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#666666', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666666', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E5E5E5', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    cursor={{ fill: '#F7F7F9' }}
                  />
                  <Bar dataKey="sales" fill="#1A1A1A" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-[#E5E5E5] shadow-sm">
          <h3 className="text-lg font-bold mb-6">Sales by Category</h3>
          <div className="h-[220px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#666666]">
                No sales data yet
              </div>
            )}
          </div>
          <div className="space-y-3 mt-6">
            {categoryData.map((cat, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-[#666666]">{cat.name}</span>
                </div>
                <span className="font-bold">{cat.value.toLocaleString()} UZS</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
