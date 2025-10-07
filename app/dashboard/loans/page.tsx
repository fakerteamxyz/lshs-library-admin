"use client";

import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Search, RotateCcw, Eye, Calendar } from "lucide-react";
import { LoanForm } from '@/components/forms/loan-form';
import { Loan } from '@/types';

interface LoansResponse {
  loans: Loan[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isIssueDialogOpen, setIsIssueDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(selectedStatus && { status: selectedStatus }),
      });
      
      const response = await fetch(`/api/loans?${params}`);
      if (response.ok) {
        const data: LoansResponse = await response.json();
        setLoans(data.loans);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, [currentPage, searchTerm, selectedStatus]);

  const handleReturn = async (loanId: string) => {
    try {
      const response = await fetch(`/api/loans/${loanId}/return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        fetchLoans();
      }
    } catch (error) {
      console.error('Error returning book:', error);
    }
  };

  const handleView = (loan: Loan) => {
    setSelectedLoan(loan);
    setIsViewDialogOpen(true);
  };

  const handleFormSubmit = () => {
    fetchLoans();
    setIsIssueDialogOpen(false);
    setSelectedLoan(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'returned':
        return 'bg-green-100 text-green-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status !== 'active') return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Loans Management</h2>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search loans..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-8 w-[250px]"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="returned">Returned</option>
            <option value="overdue">Overdue</option>
          </select>
          <Dialog open={isIssueDialogOpen} onOpenChange={setIsIssueDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Issue Book
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Issue New Book</DialogTitle>
              </DialogHeader>
              <LoanForm onSubmit={handleFormSubmit} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Book</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Borrow Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Return Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Late Fee</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  Loading loans...
                </TableCell>
              </TableRow>
            ) : loans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  No loans found
                </TableCell>
              </TableRow>
            ) : (
              loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{loan.book?.title}</div>
                      <div className="text-sm text-gray-500">{loan.book?.author}</div>
                      {loan.book?.isbn && (
                        <div className="text-xs text-gray-400">ISBN: {loan.book.isbn}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{loan.member?.name}</div>
                      <div className="text-sm text-gray-500">{loan.member?.studentId}</div>
                      <div className="text-xs text-gray-400">{loan.member?.grade}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(loan.borrowDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className={isOverdue(loan.dueDate, loan.status) ? 'text-red-600 font-medium' : ''}>
                      {new Date(loan.dueDate).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    {loan.returnDate 
                      ? new Date(loan.returnDate).toLocaleDateString() 
                      : '-'
                    }
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(loan.status)}>
                      {loan.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    ${loan.lateFee}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(loan)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {loan.status === 'active' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Return Book?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to return "{loan.book?.title}" borrowed by {loan.member?.name}?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleReturn(loan.id)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Return Book
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Loan Details</DialogTitle>
          </DialogHeader>
          {selectedLoan && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Book Title</label>
                  <p className="mt-1 font-medium">{selectedLoan.book?.title}</p>
                  <p className="text-sm text-gray-500">{selectedLoan.book?.author}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Member</label>
                  <p className="mt-1 font-medium">{selectedLoan.member?.name}</p>
                  <p className="text-sm text-gray-500">{selectedLoan.member?.studentId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Borrow Date</label>
                  <p className="mt-1">
                    {new Date(selectedLoan.borrowDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Due Date</label>
                  <p className="mt-1">
                    {new Date(selectedLoan.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Return Date</label>
                  <p className="mt-1">
                    {selectedLoan.returnDate 
                      ? new Date(selectedLoan.returnDate).toLocaleDateString() 
                      : 'Not returned yet'
                    }
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <div className="mt-1">
                    <Badge className={getStatusColor(selectedLoan.status)}>
                      {selectedLoan.status}
                    </Badge>
                  </div>
                </div>
              </div>
              {selectedLoan.lateFee > 0 && (
                <div className="bg-red-50 p-3 rounded-md">
                  <label className="text-sm font-medium text-red-800">Late Fee</label>
                  <p className="mt-1 text-lg font-semibold text-red-600">
                    ${selectedLoan.lateFee}
                  </p>
                </div>
              )}
              {selectedLoan.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Notes</label>
                  <p className="mt-1">{selectedLoan.notes}</p>
                </div>
              )}
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Close
                </Button>
                {selectedLoan.status === 'active' && (
                  <Button 
                    onClick={() => {
                      setIsViewDialogOpen(false);
                      handleReturn(selectedLoan.id);
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Return Book
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}