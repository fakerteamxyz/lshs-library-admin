import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { z } from 'zod';
import { eq, like, and, or, desc, isNull } from 'drizzle-orm';

const loanSchema = z.object({
  bookId: z.string().min(1, 'Book ID is required'),
  memberId: z.string().min(1, 'Member ID is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  notes: z.string().optional(),
});

const updateLoanSchema = z.object({
  dueDate: z.string().optional(),
  returnDate: z.string().optional(),
  status: z.enum(['active', 'returned', 'overdue']).optional(),
  lateFee: z.number().min(0).optional(),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const memberId = searchParams.get('memberId') || '';
    const bookId = searchParams.get('bookId') || '';
    const offset = (page - 1) * limit;

    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          like(librarySchema.book.title, `%${search}%`),
          like(librarySchema.book.author, `%${search}%`),
          like(librarySchema.member.name, `%${search}%`),
          like(librarySchema.member.studentId, `%${search}%`)
        )
      );
    }
    
    if (status) {
      conditions.push(eq(librarySchema.loan.status, status));
    }
    
    if (memberId) {
      conditions.push(eq(librarySchema.loan.memberId, memberId));
    }
    
    if (bookId) {
      conditions.push(eq(librarySchema.loan.bookId, bookId));
    }

    const loans = await db
      .select({
        id: librarySchema.loan.id,
        bookId: librarySchema.loan.bookId,
        memberId: librarySchema.loan.memberId,
        borrowDate: librarySchema.loan.borrowDate,
        dueDate: librarySchema.loan.dueDate,
        returnDate: librarySchema.loan.returnDate,
        status: librarySchema.loan.status,
        lateFee: librarySchema.loan.lateFee,
        notes: librarySchema.loan.notes,
        createdAt: librarySchema.loan.createdAt,
        updatedAt: librarySchema.loan.updatedAt,
        book: {
          id: librarySchema.book.id,
          title: librarySchema.book.title,
          author: librarySchema.book.author,
          isbn: librarySchema.book.isbn,
        },
        member: {
          id: librarySchema.member.id,
          name: librarySchema.member.name,
          email: librarySchema.member.email,
          studentId: librarySchema.member.studentId,
        },
      })
      .from(librarySchema.loan)
      .leftJoin(librarySchema.book, eq(librarySchema.loan.bookId, librarySchema.book.id))
      .leftJoin(librarySchema.member, eq(librarySchema.loan.memberId, librarySchema.member.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(librarySchema.loan.borrowDate))
      .limit(limit)
      .offset(offset);

    const totalCount = await db
      .select({ count: librarySchema.loan.id })
      .from(librarySchema.loan)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return NextResponse.json({
      loans,
      pagination: {
        page,
        limit,
        total: totalCount.length,
        pages: Math.ceil(totalCount.length / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching loans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = loanSchema.parse(body);

    // Check if book exists and is available
    const [book] = await db
      .select()
      .from(librarySchema.book)
      .where(eq(librarySchema.book.id, validatedData.bookId))
      .limit(1);

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    if (book.availableCopies <= 0) {
      return NextResponse.json(
        { error: 'Book is not available for loan' },
        { status: 400 }
      );
    }

    // Check if member exists and is active
    const [member] = await db
      .select()
      .from(librarySchema.member)
      .where(eq(librarySchema.member.id, validatedData.memberId))
      .limit(1);

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    if (member.status !== 'active') {
      return NextResponse.json(
        { error: 'Member is not active and cannot borrow books' },
        { status: 400 }
      );
    }

    // Check if member has overdue books
    const [overdueLoans] = await db
      .select()
      .from(librarySchema.loan)
      .where(
        and(
          eq(librarySchema.loan.memberId, validatedData.memberId),
          eq(librarySchema.loan.status, 'active')
        )
      )
      .limit(1);

    if (overdueLoans) {
      const dueDate = new Date(overdueLoans.dueDate);
      const today = new Date();
      if (today > dueDate) {
        return NextResponse.json(
          { error: 'Member has overdue books. Please return them before borrowing new books.' },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    
    // Create the loan
    const [newLoan] = await db
      .insert(librarySchema.loan)
      .values({
        ...validatedData,
        borrowDate: now,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    // Update book available copies
    await db
      .update(librarySchema.book)
      .set({
        availableCopies: book.availableCopies - 1,
        updatedAt: now,
      })
      .where(eq(librarySchema.book.id, validatedData.bookId));

    // Create loan history entry
    await db
      .insert(librarySchema.loanHistory)
      .values({
        loanId: newLoan.id,
        action: 'borrowed',
        actionDate: now,
        performedBy: validatedData.memberId,
      });

    return NextResponse.json(newLoan, { status: 201 });
  } catch (error) {
    console.error('Error creating loan:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create loan' },
      { status: 500 }
    );
  }
}