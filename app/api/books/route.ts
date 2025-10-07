import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { z } from 'zod';
import { eq, like, and, or, desc } from 'drizzle-orm';

const bookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  isbn: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  status: z.enum(['available', 'unavailable', 'maintenance']).default('available'),
  totalCopies: z.number().min(1, 'Total copies must be at least 1').default(1),
  availableCopies: z.number().min(0, 'Available copies cannot be negative').default(1),
  publishedYear: z.number().min(1000).max(new Date().getFullYear()).optional(),
  publisher: z.string().optional(),
  description: z.string().optional(),
  coverImage: z.string().optional(),
});

const updateBookSchema = bookSchema.partial();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const offset = (page - 1) * limit;

    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          like(librarySchema.book.title, `%${search}%`),
          like(librarySchema.book.author, `%${search}%`),
          like(librarySchema.book.isbn, `%${search}%`)
        )
      );
    }
    
    if (category) {
      conditions.push(eq(librarySchema.book.category, category));
    }
    
    if (status) {
      conditions.push(eq(librarySchema.book.status, status));
    }

    const books = await db
      .select()
      .from(librarySchema.book)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(librarySchema.book.createdAt))
      .limit(limit)
      .offset(offset);

    const totalCount = await db
      .select({ count: librarySchema.book.id })
      .from(librarySchema.book)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return NextResponse.json({
      books,
      pagination: {
        page,
        limit,
        total: totalCount.length,
        pages: Math.ceil(totalCount.length / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching books:', error);
    return NextResponse.json(
      { error: 'Failed to fetch books' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = bookSchema.parse(body);

    // Check if ISBN already exists (if provided)
    if (validatedData.isbn) {
      const existingBook = await db
        .select()
        .from(librarySchema.book)
        .where(eq(librarySchema.book.isbn, validatedData.isbn))
        .limit(1);

      if (existingBook.length > 0) {
        return NextResponse.json(
          { error: 'Book with this ISBN already exists' },
          { status: 400 }
        );
      }
    }

    // Ensure availableCopies doesn't exceed totalCopies
    if (validatedData.availableCopies > validatedData.totalCopies) {
      validatedData.availableCopies = validatedData.totalCopies;
    }

    const [newBook] = await db
      .insert(librarySchema.book)
      .values({
        ...validatedData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newBook, { status: 201 });
  } catch (error) {
    console.error('Error creating book:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create book' },
      { status: 500 }
    );
  }
}