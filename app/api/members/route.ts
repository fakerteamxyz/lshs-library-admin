import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { z } from 'zod';
import { eq, like, and, or, desc } from 'drizzle-orm';

const memberSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  grade: z.string().min(1, 'Grade is required'),
  status: z.enum(['active', 'inactive', 'suspended']).default('active'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

const updateMemberSchema = memberSchema.partial();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const grade = searchParams.get('grade') || '';
    const status = searchParams.get('status') || '';
    const offset = (page - 1) * limit;

    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          like(librarySchema.member.name, `%${search}%`),
          like(librarySchema.member.email, `%${search}%`),
          like(librarySchema.member.studentId, `%${search}%`)
        )
      );
    }
    
    if (grade) {
      conditions.push(eq(librarySchema.member.grade, grade));
    }
    
    if (status) {
      conditions.push(eq(librarySchema.member.status, status));
    }

    const members = await db
      .select()
      .from(librarySchema.member)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(librarySchema.member.createdAt))
      .limit(limit)
      .offset(offset);

    const totalCount = await db
      .select({ count: librarySchema.member.id })
      .from(librarySchema.member)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return NextResponse.json({
      members,
      pagination: {
        page,
        limit,
        total: totalCount.length,
        pages: Math.ceil(totalCount.length / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json(
      { error: 'Failed to fetch members' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = memberSchema.parse(body);

    // Check if email already exists
    const [existingEmail] = await db
      .select()
      .from(librarySchema.member)
      .where(eq(librarySchema.member.email, validatedData.email))
      .limit(1);

    if (existingEmail) {
      return NextResponse.json(
        { error: 'Member with this email already exists' },
        { status: 400 }
      );
    }

    // Check if student ID already exists
    const [existingStudentId] = await db
      .select()
      .from(librarySchema.member)
      .where(eq(librarySchema.member.studentId, validatedData.studentId))
      .limit(1);

    if (existingStudentId) {
      return NextResponse.json(
        { error: 'Member with this student ID already exists' },
        { status: 400 }
      );
    }

    const [newMember] = await db
      .insert(librarySchema.member)
      .values({
        ...validatedData,
        membershipDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newMember, { status: 201 });
  } catch (error) {
    console.error('Error creating member:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create member' },
      { status: 500 }
    );
  }
}