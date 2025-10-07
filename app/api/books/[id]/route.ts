import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { z } from 'zod';
import { eq } from 'drizzle-orm';

const updateBookSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  author: z.string().min(1, 'Author is required').optional(),
  isbn: z.string().optional(),
  category: z.string().min(1, 'Category is required').optional(),
  status: z.enum(['available', 'unavailable', 'maintenance']).optional(),
  totalCopies: z.number().min(1, 'Total copies must be at least 1').optional(),
  availableCopies: z.number().min(0, 'Available copies cannot be negative').optional(),
  publishedYear: z.number().min(1000).max(new Date().getFullYear()).optional(),
  publisher: z.string().optional(),
  description: z.string().optional(),
  coverImage: z.string().optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    
    const [book] = await db
      .select()
      .from(librarySchema.book)
      .where(eq(librarySchema.book.id, id))
      .limit(1);

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(book);
  } catch (error) {
    console.error('Error fetching book:', error);
    return NextResponse.json(
      { error: 'Failed to fetch book' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = updateBookSchema.parse(body);

    // Check if book exists
    const [existingBook] = await db
      .select()
      .from(librarySchema.book)
      .where(eq(librarySchema.book.id, id))
      .limit(1);

    if (!existingBook) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    // Check if ISBN already exists (if provided and different from current)
    if (validatedData.isbn && validatedData.isbn !== existingBook.isbn) {
      const [isbnExists] = await db
        .select()
        .from(librarySchema.book)
        .where(eq(librarySchema.book.isbn, validatedData.isbn))
        .limit(1);

      if (isbnExists) {
        return NextResponse.json(
          { error: 'Book with this ISBN already exists' },
          { status: 400 }
        );
      }
    }

    // Update availableCopies if totalCopies is changed
    if (validatedData.totalCopies && validatedData.availableCopies) {
      if (validatedData.availableCopies > validatedData.totalCopies) {
        validatedData.availableCopies = validatedData.totalCopies;
      }
    }

    const [updatedBook] = await db
      .update(librarySchema.book)
      .set({
        ...validatedData,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(librarySchema.book.id, id))
      .returning();

    return NextResponse.json(updatedBook);
  } catch (error) {
    console.error('Error updating book:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update book' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;

    // Check if book exists
    const [existingBook] = await db
      .select()
      .from(librarySchema.book)
      .where(eq(librarySchema.book.id, id))
      .limit(1);

    if (!existingBook) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    // Check if book has active loans
    const [activeLoans] = await db
      .select({ count: librarySchema.loan.id })
      .from(librarySchema.loan)
      .where(
        eq(librarySchema.loan.bookId, id)
      )
      .limit(1);

    if (activeLoans) {
      return NextResponse.json(
        { error: 'Cannot delete book with active loans' },
        { status: 400 }
      );
    }

    await db.delete(librarySchema.book).where(eq(librarySchema.book.id, id));

    return NextResponse.json(
      { message: 'Book deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting book:', error);
    return NextResponse.json(
      { error: 'Failed to delete book' },
      { status: 500 }
    );
  }
}