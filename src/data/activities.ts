export const MOCK_ACTIVITIES = [
  ...Array.from({ length: 50 }).map((_, i) => {
    const today = new Date();
    // Randomize time today from 00:00 to 23:59
    const randomHour = Math.floor(Math.random() * 24);
    const randomMinute = Math.floor(Math.random() * 60);
    const loginTime = new Date(today.setHours(randomHour, randomMinute, 0, 0));
    
    // Simulate typical browsing session
    const logoutTime = new Date(loginTime.getTime() + Math.random() * 10 * 60000); // 0 to 10 mins

    const pages = Math.random() > 0.5 
      ? ['/', '/products', '/checkout'] 
      : ['/', '/profile'];
      
    return {
      userId: `user_mock_${i % 10}`, // 10 unique users
      loginTime: loginTime.toISOString(),
      logoutTime: logoutTime.toISOString(),
      pages,
      device: Math.random() > 0.7 ? 'mobile' : 'desktop'
    };
  })
];
