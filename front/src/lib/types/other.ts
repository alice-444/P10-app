//navbar
export type AccountButtonProps = {
  onClick: () => void;
  className?: string;
};

// faq page
export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQListProps {
  items: FAQItem[];
}


//pagination

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
