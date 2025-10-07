"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Book, Member } from '@/types';

const loanSchema = z.object({
  bookId: z.string().min(1, 'Book is required'),
  memberId: z.string().min(1, 'Member is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  notes: z.string().optional(),
});

type LoanFormData = z.infer<typeof loanSchema>;

interface LoanFormProps {
  onSubmit: () => void;
}

export function LoanForm({ onSubmit }: LoanFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  const form = useForm<LoanFormData>({
    resolver: zodResolver(loanSchema),
    defaultValues: {
      bookId: '',
      memberId: '',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days from now
      notes: '',
    },
  });

  useEffect(() => {
    const fetchBooksAndMembers = async () => {
      try {
        setLoading(true);
        
        // Fetch available books
        const booksResponse = await fetch('/api/books?status=available&limit=1000');
        if (booksResponse.ok) {
          const booksData = await booksResponse.json();
          setBooks(booksData.books);
        }

        // Fetch active members
        const membersResponse = await fetch('/api/members?status=active&limit=1000');
        if (membersResponse.ok) {
          const membersData = await membersResponse.json();
          setMembers(membersData.members);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooksAndMembers();
  }, []);

  const handleSubmit = async (data: LoanFormData) => {
    try {
      setIsSubmitting(true);
      
      const response = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        onSubmit();
      } else {
        const error = await response.json();
        console.error('Error issuing book:', error);
      }
    } catch (error) {
      console.error('Error issuing book:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedBook = books.find(book => book.id === form.watch('bookId'));
  const selectedMember = members.find(member => member.id === form.watch('memberId'));

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading books and members...</div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="bookId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Book</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a book" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {books
                      .filter(book => book.availableCopies > 0)
                      .map((book) => (
                        <SelectItem key={book.id} value={book.id}>
                          {book.title} - {book.author} ({book.availableCopies} available)
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="memberId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Member</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a member" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name} - {member.studentId} ({member.grade})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due Date</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  min={new Date().toISOString().split('T')[0]}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {selectedBook && (
          <div className="bg-gray-50 p-3 rounded-md">
            <h4 className="font-medium text-sm mb-2">Book Details:</h4>
            <div className="text-sm text-gray-600">
              <p><strong>Title:</strong> {selectedBook.title}</p>
              <p><strong>Author:</strong> {selectedBook.author}</p>
              <p><strong>Category:</strong> {selectedBook.category}</p>
              {selectedBook.isbn && <p><strong>ISBN:</strong> {selectedBook.isbn}</p>}
              <p><strong>Available Copies:</strong> {selectedBook.availableCopies} / {selectedBook.totalCopies}</p>
            </div>
          </div>
        )}

        {selectedMember && (
          <div className="bg-gray-50 p-3 rounded-md">
            <h4 className="font-medium text-sm mb-2">Member Details:</h4>
            <div className="text-sm text-gray-600">
              <p><strong>Name:</strong> {selectedMember.name}</p>
              <p><strong>Student ID:</strong> {selectedMember.studentId}</p>
              <p><strong>Grade:</strong> {selectedMember.grade}</p>
              <p><strong>Email:</strong> {selectedMember.email}</p>
              <p><strong>Status:</strong> <span className="inline-block px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">{selectedMember.status}</span></p>
            </div>
          </div>
        )}

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any notes about this loan..."
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onSubmit}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !selectedBook || !selectedMember}>
            {isSubmitting ? 'Issuing...' : 'Issue Book'}
          </Button>
        </div>
      </form>
    </Form>
  );
}