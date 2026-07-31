export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refresh: '/auth/refresh-token',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  dashboard: {
    houseOwner: '/dashboard/house-owner',
    vanDriver: '/dashboard/van-driver',
    stsManager: '/dashboard/sts-manager',
    landfillManager: '/dashboard/landfill-manager',
    areaHead: '/dashboard/area-head',
    mayor: '/dashboard/mayor',
  },
  pickups: {
    base: '/pickups',
    cancel: (id: string) => `/pickups/${id}/cancel`,
    qrConfirm: (id: string) => `/pickups/${id}/qr-confirm`,
  },
  complaints: {
    base: '/complaints',
    updateStatus: (id: string) => `/complaints/${id}/status`,
  },
  rewards: {
    me: '/rewards/me',
    transactions: '/rewards/transactions',
  },
  vans: {
    currentLoad: '/vans/current-load',
    pendingRequests: '/vans/pending-requests',
    trips: '/vans/trips',
  },
  sts: {
    overview: '/sts/overview',
    incomingVans: '/sts/incoming-vans',
    vanVerifications: '/sts/van-verifications',
    truckRequests: (stsId: string) => `/sts/${stsId}/truck-requests`,
  },
  trucks: {
    base: '/trucks',
    recommendations: '/trucks/recommendations',
    dispatch: (truckId: string) => `/trucks/${truckId}/dispatch`,
  },
  landfills: {
    receiveTruck: (landfillId: string) => `/landfills/${landfillId}/receive-truck`,
    receiving: '/landfills/receiving',
  },
  notifications: {
    base: '/notifications',
    unreadCount: '/notifications/unread-count',
    read: (id: string) => `/notifications/${id}/read`,
    readAll: '/notifications/read-all',
  },
};
