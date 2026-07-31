export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export const getPaginationParams = (
  pageQuery?: string | number,
  limitQuery?: string | number,
  defaultLimit = 10,
  maxLimit = 100,
): PaginationParams => {
  const page = Math.max(1, parseInt(String(pageQuery || 1), 10));
  const rawLimit = parseInt(String(limitQuery || defaultLimit), 10);
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const formatPaginatedMeta = (
  total: number,
  page: number,
  limit: number,
): PaginatedMeta => {
  const totalPages = Math.ceil(total / limit) || 1;
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
