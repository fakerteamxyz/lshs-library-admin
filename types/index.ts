export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  category: string;
  status: 'available' | 'unavailable' | 'maintenance';
  totalCopies: number;
  availableCopies: number;
  publishedYear?: number;
  publisher?: string;
  description?: string;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  studentId: string;
  grade: string;
  status: 'active' | 'inactive' | 'suspended';
  phone?: string;
  address?: string;
  membershipDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Loan {
  id: string;
  bookId: string;
  memberId: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
  lateFee: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  book?: {
    id: string;
    title: string;
    author: string;
    isbn?: string;
    category?: string;
  };
  member?: {
    id: string;
    name: string;
    email: string;
    studentId: string;
    grade?: string;
  };
}

export interface LibraryStatistics {
  overview: {
    totalBooks: number;
    availableBooks: number;
    totalMembers: number;
    activeMembers: number;
    activeLoans: number;
    overdueLoans: number;
    monthlyBorrows: number;
    monthlyReturns: number;
  };
  popularBooks: Array<{
    id: string;
    title: string;
    author: string;
    borrowCount: number;
  }>;
  recentActivities: Array<{
    id: string;
    action: string;
    date: string;
    bookTitle: string;
    memberName: string;
  }>;
}