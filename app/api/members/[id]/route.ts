import { NextRequest, NextResponse } from 'next/server';
import { db, librarySchema } from '@/db';
import { z } from 'zod';
import { eq } from 'drizzle-orm';

const updateMemberSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  email: z.string().email('Valid email is required').optional(),
  studentId: z.string().min(1, 'Student ID is required').optional(),
  grade: z.string().min(1, 'Grade is required').optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    
    const [member] = await db
      .select()
      .from(librarySchema.member)
      .where(eq(librarySchema.member.id, id))
      .limit(1);

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(member);
  } catch (error) {
    console.error('Error fetching member:', error);
    return NextResponse.json(
      { error: 'Failed to fetch member' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = updateMemberSchema.parse(body);

    // Check if member exists
    const [existingMember] = await db
      .select()
      .from(librarySchema.member)
      .where(eq(librarySchema.member.id, id))
      .limit(1);

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    // Check if email already exists (if provided and different from current)
    if (validatedData.email && validatedData.email !== existingMember.email) {
      const [emailExists] = await db
        .select()
        .from(librarySchema.member)
        .where(eq(librarySchema.member.email, validatedData.email))
        .limit(1);

      if (emailExists) {
        return NextResponse.json(
          { error: 'Member with this email already exists' },
          { status: 400 }
        );
      }
    }

    // Check if student ID already exists (if provided and different from current)
    if (validatedData.studentId && validatedData.studentId !== existingMember.studentId) {
      const [studentIdExists] = await db
        .select()
        .from(librarySchema.member)
        .where(eq(librarySchema.member.studentId, validatedData.studentId))
        .limit(1);

      if (studentIdExists) {
        return NextResponse.json(
          { error: 'Member with this student ID already exists' },
          { status: 400 }
        );
      }
    }

    const [updatedMember] = await db
      .update(librarySchema.member)
      .set({
        ...validatedData,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(librarySchema.member.id, id))
      .returning();

    return NextResponse.json(updatedMember);
  } catch (error) {
    console.error('Error updating member:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update member' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;

    // Check if member exists
    const [existingMember] = await db
      .select()
      .from(librarySchema.member)
      .where(eq(librarySchema.member.id, id))
      .limit(1);

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    // Check if member has active loans
    const [activeLoans] = await db
      .select({ count: librarySchema.loan.id })
      .from(librarySchema.loan)
      .where(eq(librarySchema.loan.memberId, id))
      .limit(1);

    if (activeLoans) {
      return NextResponse.json(
        { error: 'Cannot delete member with active loans' },
        { status: 400 }
      );
    }

    await db.delete(librarySchema.member).where(eq(librarySchema.member.id, id));

    return NextResponse.json(
      { message: 'Member deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting member:', error);
    return NextResponse.json(
      { error: 'Failed to delete member' },
      { status: 500 }
    );
  }
}