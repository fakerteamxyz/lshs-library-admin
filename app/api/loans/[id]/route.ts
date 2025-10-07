import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';

const updateLoanSchema = z.object({
  dueDate: z.string().optional(),
  returnDate: z.string().optional(),
  status: z.enum(['active', 'returned', 'overdue']).optional(),
  lateFee: z.number().min(0).optional(),
  notes: z.string().optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    
    const [loan] = await db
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
          category: librarySchema.book.category,
        },
        member: {
          id: librarySchema.member.id,
          name: librarySchema.member.name,
          email: librarySchema.member.email,
          studentId: librarySchema.member.studentId,
          grade: librarySchema.member.grade,
        },
      })
      .from(librarySchema.loan)
      .leftJoin(librarySchema.book, eq(librarySchema.loan.bookId, librarySchema.book.id))
      .leftJoin(librarySchema.member, eq(librarySchema.loan.memberId, librarySchema.member.id))
      .where(eq(librarySchema.loan.id, id))
      .limit(1);

    if (!loan) {
      return NextResponse.json(
        { error: 'Loan not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(loan);
  } catch (error) {
    console.error('Error fetching loan:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loan' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = updateLoanSchema.parse(body);

    // Check if loan exists
    const [existingLoan] = await db
      .select()
      .from(librarySchema.loan)
      .where(eq(librarySchema.loan.id, id))
      .limit(1);

    if (!existingLoan) {
      return NextResponse.json(
        { error: 'Loan not found' },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    let updatedData = { ...validatedData, updatedAt: now };

    // If returning a book
    if (validatedData.returnDate || validatedData.status === 'returned') {
      updatedData.returnDate = validatedData.returnDate || now;
      updatedData.status = 'returned';

      // Calculate late fee if applicable
      const dueDate = new Date(existingLoan.dueDate);
      const returnDate = new Date(updatedData.returnDate);
      const daysLate = Math.ceil((returnDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysLate > 0) {
        updatedData.lateFee = daysLate * 10; // $10 per day late fee
      }

      // Get book to update available copies
      const [book] = await db
        .select()
        .from(librarySchema.book)
        .where(eq(librarySchema.book.id, existingLoan.bookId))
        .limit(1);

      if (book) {
        await db
          .update(librarySchema.book)
          .set({
            availableCopies: book.availableCopies + 1,
            updatedAt: now,
          })
          .where(eq(librarySchema.book.id, existingLoan.bookId));
      }

      // Create loan history entry
      await db
        .insert(librarySchema.loanHistory)
        .values({
          loanId: id,
          action: 'returned',
          actionDate: now,
          notes: updatedData.lateFee > 0 ? `Late fee: $${updatedData.lateFee}` : undefined,
          performedBy: existingLoan.memberId,
        });
    }

    const [updatedLoan] = await db
      .update(librarySchema.loan)
      .set(updatedData)
      .where(eq(librarySchema.loan.id, id))
      .returning();

    return NextResponse.json(updatedLoan);
  } catch (error) {
    console.error('Error updating loan:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update loan' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;

    // Check if loan exists
    const [existingLoan] = await db
      .select()
      .from(librarySchema.loan)
      .where(eq(librarySchema.loan.id, id))
      .limit(1);

    if (!existingLoan) {
      return NextResponse.json(
        { error: 'Loan not found' },
        { status: 404 }
      );
    }

    // Only allow deletion of returned loans
    if (existingLoan.status === 'active') {
      return NextResponse.json(
        { error: 'Cannot delete active loan. Please return the book first.' },
        { status: 400 }
      );
    }

    await db.delete(librarySchema.loan).where(eq(librarySchema.loan.id, id));

    return NextResponse.json(
      { message: 'Loan deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting loan:', error);
    return NextResponse.json(
      { error: 'Failed to delete loan' },
      { status: 500 }
    );
  }
}