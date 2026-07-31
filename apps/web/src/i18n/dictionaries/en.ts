export const en = {
  // Brand & Navigation
  brand: {
    name: 'WasteFlowBD',
    tagline: 'Smart Waste Management System Bangladesh',
    city: 'Dhaka North City Corporation',
  },
  nav: {
    home: 'Home',
    howItWorks: 'How It Works',
    features: 'Features',
    roles: 'User Roles',
    journey: 'Waste Journey',
    sustainability: 'Impact',
    faq: 'FAQ',
    login: 'Login',
    dashboard: 'Dashboard',
    getStarted: 'Get Started',
  },

  // Homepage Hero
  hero: {
    badge: 'Smart & Accountable Municipal Waste Management',
    title: 'Smarter Waste Collection for Cleaner Cities',
    subtitle: 'A location-aware, AI-assisted waste management platform built for Bangladesh — tracking waste seamlessly from houses through manual pedal vans to STS and central landfills.',
    ctaPrimary: 'Get Started',
    ctaSecondary: 'See How It Works',
    trustNote: 'Verified Collection • Real-time Monitoring • Reward System',
  },

  // Trust Strip / Benefits
  benefits: {
    verifiedPickup: 'Verified House Pickup',
    verifiedPickupDesc: 'Every collection validated with unique QR scanning & location check.',
    aiScanner: 'AI Waste Separation',
    aiScannerDesc: 'Instant camera recognition encouraging organic vs recyclable separation.',
    stsTracking: 'STS Capacity Monitoring',
    stsTrackingDesc: 'Live load meters preventing overflow at Secondary Transfer Stations.',
    smartDispatch: 'Smart Truck Dispatching',
    smartDispatchDesc: 'Advisory routing matching 30-ton dump truck capacity with landfill demand.',
    citizenRewards: 'Citizen Reward System',
    citizenRewardsDesc: 'Earn points for waste separation redeemable for utility rebates.',
  },

  // 5-Step Process
  howItWorks: {
    title: 'How WasteFlowBD Operates',
    subtitle: 'From household waste generation to central sanitary landfill processing in five transparent steps.',
    step1Title: '1. Identify & Separate',
    step1Desc: 'Citizens separate waste into organic and recyclable categories, optionally using AI camera assistance.',
    step2Title: '2. Request Collection',
    step2Desc: 'Citizens initiate a pickup request or follow scheduled neighborhood pedal-van rounds.',
    step3Title: '3. QR & Van Verification',
    step3Desc: 'Manual pedal-van drivers scan house QR codes and record verified weight upon pickup.',
    step4Title: '4. STS Unloading & Capacity',
    step4Desc: 'Vans deposit collected waste at neighborhood STS stations where capacity is monitored live.',
    step5Title: '5. Motorized Truck Transport',
    step5Desc: 'Heavy motorized dump trucks receive dispatched loads from STS and deliver waste to central landfills.',
  },

  // Features Showcase
  featuresSection: {
    title: 'Comprehensive Smart City Capabilities',
    subtitle: 'Modern digital tools tailored for city authorities, collection crews, and citizens.',
    aiScan: 'AI Waste Scanner',
    aiScanDesc: 'TensorFlow-powered visual waste classification with human verification fallback.',
    qrCode: 'Unique House QR Codes',
    qrCodeDesc: 'Tamper-proof digital identifiers printed for each registered holding.',
    vanTracker: 'Pedal Van Operations',
    vanTrackerDesc: 'Capacity limits and trip counts for manual neighborhood collection vans without fuel overhead.',
    stsCapacity: 'Live STS Overflow Alerts',
    stsCapacityDesc: 'Visual capacity indicators triggering alerts when stations reach 85% fullness.',
    truckRec: 'Truck Dispatch Recommendations',
    truckRecDesc: 'Algorithmic truck assignment based on tonnage, distance, and driver shift limits.',
    complaints: 'Citizen Complaint Resolver',
    complaintsDesc: 'Direct channel to report missed pickups, spillage, or improper dumping.',
    analytics: 'City-wide Command Analytics',
    analyticsDesc: 'Real-time overview for Mayors and Ward Inspectors to evaluate collection efficiency.',
  },

  // Interactive Roles Showcase
  rolesSection: {
    title: 'Role-Based Dashboard Portals',
    subtitle: 'Tailored interfaces providing appropriate control and visibility for every user.',
    selectRole: 'Select a role to preview capabilities:',
    houseOwnerTitle: 'House Owner (Citizen)',
    houseOwnerDesc: 'Request waste pickups, earn separation rewards, track van arrival, and report complaints.',
    vanDriverTitle: 'Manual Pedal-Van Driver',
    vanDriverDesc: 'View assigned pickup route, scan household QR codes, track load weight, and deposit waste at STS.',
    stsManagerTitle: 'STS Station Manager',
    stsManagerDesc: 'Monitor station fullness, verify incoming van loads, create truck requests, and manage transfer entries.',
    landfillManagerTitle: 'Landfill Operations Manager',
    landfillManagerDesc: 'Receive heavy dump trucks, weigh net waste, resolve weight discrepancies, and inspect trip logs.',
    areaHeadTitle: 'Ward Inspector / Area Head',
    areaHeadDesc: 'Oversee ward collection coverage, resolve citizen complaints, and monitor van fleet performance.',
    mayorTitle: 'Mayor & Executive Board',
    mayorDesc: 'City-wide executive dashboard providing high-level metrics, STS alerts, and municipal analytics.',
  },

  // Waste Journey Visualization
  journeySection: {
    title: 'The Smart Waste Journey',
    subtitle: 'Clean visual tracking of waste flow across Dhaka municipal infrastructure.',
    house: 'House / Citizen',
    houseSub: 'Source Separation & QR',
    van: 'Pedal Van',
    vanSub: 'Manual Micro-Collection',
    sts: 'Secondary Transfer Station',
    stsSub: 'Neighborhood Waste Hub',
    truck: 'Motorized Truck',
    truckSub: 'Heavy Bulk Transport',
    landfill: 'Sanitary Landfill',
    landfillSub: 'Final Disposal & Processing',
  },

  // Sustainability & Community Impact
  sustainability: {
    title: 'Civic Impact & Sustainability',
    subtitle: 'Building cleaner, healthier Bangladeshi cities through structured waste management.',
    cleanerStreets: 'Cleaner Neighborhoods',
    cleanerStreetsDesc: 'Eliminates open street dumping through predictable pedal-van rounds.',
    rewardIncentive: 'Citizen Reward Incentives',
    rewardIncentiveDesc: 'Direct financial incentives for proper household waste segregation.',
    transparency: 'Complete Transparency',
    transparencyDesc: 'Digital audit trail from household scan to landfill weighbridge.',
  },

  // FAQ Accordion
  faqSection: {
    title: 'Frequently Asked Questions',
    subtitle: 'Everything you need to know about WasteFlowBD operations.',
    q1: 'How do I request a waste pickup?',
    a1: 'Log into your House Owner dashboard, click "Request Pickup", choose organic or recyclable waste, and confirm. The assigned pedal-van driver will receive your request.',
    q2: 'Is the house QR code reusable?',
    a2: 'Yes! The QR code is permanently assigned to your registered house/holding number. You can print it or display it on your phone for van drivers to scan.',
    q3: 'How are reward points earned?',
    a3: 'Reward points are awarded when van drivers scan and verify properly separated organic or recyclable waste during collection.',
    q4: 'Does the manual pedal van require fuel tracking?',
    a4: 'No. Manual pedal vans are zero-emission human-powered vehicles. Fuel tracking applies strictly to heavy motorized dump trucks transport.',
    q5: 'What happens if an STS reaches maximum capacity?',
    a5: 'The system triggers an automated alert to the STS Manager and Area Head, allowing immediate dispatch of a 10-ton motorized dump truck.',
  },

  // Final CTA
  finalCta: {
    title: 'Ready for a Cleaner, Smarter City?',
    subtitle: 'Access your specialized dashboard portal to start managing waste efficiently today.',
    loginBtn: 'Sign In to Portal',
    homeBtn: 'Back to Top',
  },

  // Footer
  footer: {
    summary: 'WasteFlowBD is Bangladesh\'s modern civic-tech platform for accountable, AI-assisted waste management from house to landfill.',
    rights: 'All rights reserved.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    osmAttribution: 'Map data © OpenStreetMap contributors',
  },

  // Login Page
  loginPage: {
    title: 'Welcome Back',
    subtitle: 'Sign in to access your role-specific waste management portal.',
    identifierLabel: 'Email or Phone Number',
    identifierPlaceholder: '01700000000 or user@smartwaste.gov.bd',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    showPassword: 'Show',
    hidePassword: 'Hide',
    submitBtn: 'Sign In',
    submittingBtn: 'Signing in...',
    demoHeader: 'Quick Demo Login Accounts (Click to autofill)',
    secureNote: '256-bit encrypted authentication session',
    backHome: 'Back to Home',
  },

  // Dashboard Shell
  dashboard: {
    headerTitle: 'Dashboard',
    systemTagline: 'Smart Waste Management System • Bangladesh',
    online: 'Connected',
    offline: 'Offline Mode',
    reconnecting: 'Reconnecting...',
    authError: 'Auth Required',
    signOut: 'Sign Out',
    profileDetails: 'Profile Details',
    settings: 'Settings',
    notificationsTitle: 'Notifications',
    markAllRead: 'Mark all as read',
    noNotifications: 'No notifications',
  },

  // Form & UI States
  ui: {
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    back: 'Back',
    next: 'Next',
    retry: 'Retry',
    search: 'Search...',
    noData: 'No data available',
    required: 'Required',
  },
};
