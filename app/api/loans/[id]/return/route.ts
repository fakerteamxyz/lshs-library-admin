import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { eq } from 'drizzle-orm';

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { notes } = body;

    // Check if loan exists and is active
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

    if (existingLoan.status !== 'active') {
      return NextResponse.json(
        { error: 'Loan is already returned' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    
    // Calculate late fee
    const dueDate = new Date(existingLoan.dueDate);
    const returnDate = new Date(now);
    const daysLate = Math.ceil((returnDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    const lateFee = daysLate > 0 ? daysLate * 10 : 0; // $10 per day

    // Update loan status
    const [updatedLoan] = await db
      .update(librarySchema.loan)
      .set({
        returnDate: now,
        status: 'returned',
        lateFee,
        notes: notes || existingLoan.notes,
        updatedAt: now,
      })
      .where(eq(librarySchema.loan.id, id))
      .returning();

    // Update book available copies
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
        notes: lateFee > 0 ? `Late fee: $${lateFee}` : notes,
        performedBy: existingLoan.memberId,
      });

    return NextResponse.json({
      loan: updatedLoan,
      lateFee,
      message: lateFee > 0 
        ? `Book returned successfully. Late fee: $${lateFee}` 
        : 'Book returned successfully'
    });
  } catch (error) {
    console.error('Error returning book:', error);
    return NextResponse.json(
      { error: 'Failed to return book' },
      { status: 500 }
    );
  }
}