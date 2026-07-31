export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  dashboard: {
    houseOwner: ['dashboard', 'house-owner'] as const,
    vanDriver: ['dashboard', 'van-driver'] as const,
    stsManager: ['dashboard', 'sts-manager'] as const,
    landfillManager: ['dashboard', 'landfill-manager'] as const,
    areaHead: ['dashboard', 'area-head'] as const,
    mayor: ['dashboard', 'mayor'] as const,
  },
  pickups: {
    all: ['pickups'] as const,
    list: (status?: string) => ['pickups', 'list', status] as const,
  },
  complaints: {
    all: ['complaints'] as const,
  },
  rewards: {
    me: ['rewards', 'me'] as const,
    transactions: ['rewards', 'transactions'] as const,
  },
  vans: {
    currentLoad: ['vans', 'current-load'] as const,
    pendingRequests: ['vans', 'pending-requests'] as const,
    trips: ['vans', 'trips'] as const,
  },
  sts: {
    overview: ['sts', 'overview'] as const,
    incomingVans: ['sts', 'incoming-vans'] as const,
  },
  trucks: {
    all: ['trucks'] as const,
    recommendations: (requestId?: string) => ['trucks', 'recommendations', requestId] as const,
  },
  landfills: {
    receiving: ['landfills', 'receiving'] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
};
