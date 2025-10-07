import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { eq, and, count, isNotNull, lt } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const today = new Date().toISOString();
    
    // Total books
    const [totalBooksResult] = await db
      .select({ count: count() })
      .from(librarySchema.book);

    // Available books
    const [availableBooksResult] = await db
      .select({ count: count() })
      .from(librarySchema.book)
      .where(and(
        eq(librarySchema.book.status, 'available'),
        lt(0, librarySchema.book.availableCopies) // availableCopies > 0
      ));

    // Total members
    const [totalMembersResult] = await db
      .select({ count: count() })
      .from(librarySchema.member);

    // Active members
    const [activeMembersResult] = await db
      .select({ count: count() })
      .from(librarySchema.member)
      .where(eq(librarySchema.member.status, 'active'));

    // Active loans
    const [activeLoansResult] = await db
      .select({ count: count() })
      .from(librarySchema.loan)
      .where(eq(librarySchema.loan.status, 'active'));

    // Overdue loans
    const [overdueLoansResult] = await db
      .select({ count: count() })
      .from(librarySchema.loan)
      .where(and(
        eq(librarySchema.loan.status, 'active'),
        lt(librarySchema.loan.dueDate, today)
      ));

    // Books borrowed this month
    const currentMonth = new Date();
    currentMonth.setDate(1);
    const monthStart = currentMonth.toISOString();
    
    const [monthlyBorrowsResult] = await db
      .select({ count: count() })
      .from(librarySchema.loan)
      .where(and(
        eq(librarySchema.loan.status, 'active'),
        lt(monthStart, librarySchema.loan.borrowDate)
      ));

    // Books returned this month
    const [monthlyReturnsResult] = await db
      .select({ count: count() })
      .from(librarySchema.loan)
      .where(and(
        eq(librarySchema.loan.status, 'returned'),
        isNotNull(librarySchema.loan.returnDate),
        lt(monthStart, librarySchema.loan.returnDate!)
      ));

    // Popular books (top 5 most borrowed)
    const popularBooks = await db
      .select({
        id: librarySchema.book.id,
        title: librarySchema.book.title,
        author: librarySchema.book.author,
        borrowCount: count(librarySchema.loan.id),
      })
      .from(librarySchema.book)
      .leftJoin(librarySchema.loan, eq(librarySchema.book.id, librarySchema.loan.bookId))
      .groupBy(librarySchema.book.id, librarySchema.book.title, librarySchema.book.author)
      .orderBy(count(librarySchema.loan.id))
      .limit(5);

    // Recent activities (last 10 loans)
    const recentActivities = await db
      .select({
        id: librarySchema.loan.id,
        action: librarySchema.loan.status,
        date: librarySchema.loan.createdAt,
        bookTitle: librarySchema.book.title,
        memberName: librarySchema.member.name,
      })
      .from(librarySchema.loan)
      .leftJoin(librarySchema.book, eq(librarySchema.loan.bookId, librarySchema.book.id))
      .leftJoin(librarySchema.member, eq(librarySchema.loan.memberId, librarySchema.member.id))
      .orderBy(librarySchema.loan.createdAt)
      .limit(10);

    const statistics = {
      overview: {
        totalBooks: totalBooksResult.count,
        availableBooks: availableBooksResult.count,
        totalMembers: totalMembersResult.count,
        activeMembers: activeMembersResult.count,
        activeLoans: activeLoansResult.count,
        overdueLoans: overdueLoansResult.count,
        monthlyBorrows: monthlyBorrowsResult.count,
        monthlyReturns: monthlyReturnsResult.count,
      },
      popularBooks,
      recentActivities,
    };

    return NextResponse.json(statistics);
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}