export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalPages: number | null;
  totalElements: number | null;
  hasNext: boolean;
};
