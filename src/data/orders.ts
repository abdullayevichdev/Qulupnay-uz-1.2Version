export const MOCK_ORDERS = [
  ...Array.from({ length: 40 }).map((_, i) => {
    const d = new Date();
    // Distribute orders across the last 7 days
    const daysAgo = Math.floor(Math.random() * 7);
    d.setDate(d.getDate() - daysAgo);
    
    // Randomize order items and total
    const categories = ['Cakes', 'Cupcakes', 'Desserts', 'Pastries'];
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const price = Math.floor(Math.random() * 150000) + 50000;
    
    return {
      userId: `user_mock_${i % 5}`,
      status: 'completed',
      total: price,
      items: [
        {
          name: 'Mock Product',
          category: randomCategory,
          price: price,
          quantity: 1
        }
      ],
      createdAt: d.toISOString()
    };
  })
];
