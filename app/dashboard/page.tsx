"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LibraryStatistics } from "@/types";
import { Book, Users, RotateCcw, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";

export default function Page() {
  const [statistics, setStatistics] = useState<LibraryStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await fetch('/api/statistics');
        if (response.ok) {
          const data = await response.json();
          setStatistics(data);
        }
      } catch (error) {
        console.error('Error fetching statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-lg">Loading dashboard...</div>
          </div>
        </div>
      </div>
    );
  }

  const overview = statistics?.overview || {};

  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <div className="px-4 lg:px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Library Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome to Lareh Sago Halaban High School 1 Library System
              </p>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 px-4 lg:px-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Books</CardTitle>
              <Book className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.totalBooks || 0}</div>
              <p className="text-xs text-muted-foreground">
                {overview.availableBooks || 0} available
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.activeMembers || 0}</div>
              <p className="text-xs text-muted-foreground">
                {overview.totalMembers || 0} total members
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
              <RotateCcw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.activeLoans || 0}</div>
              <p className="text-xs text-muted-foreground">
                {overview.overdueLoans || 0} overdue
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Activity</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.monthlyBorrows || 0}</div>
              <p className="text-xs text-muted-foreground">
                {overview.monthlyReturns || 0} returned this month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Popular Books */}
        {statistics?.popularBooks && statistics.popularBooks.length > 0 && (
          <div className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Most Popular Books</CardTitle>
                <CardDescription>Top 5 most borrowed books in the library</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {statistics.popularBooks.map((book, index) => (
                    <div key={book.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-800 rounded-full font-medium text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{book.title}</p>
                          <p className="text-sm text-muted-foreground">{book.author}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{book.borrowCount} loans</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Activities */}
        {statistics?.recentActivities && statistics.recentActivities.length > 0 && (
          <div className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>Latest library activities and transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {statistics.recentActivities.slice(0, 5).map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.action === 'active' ? 'bg-blue-500' : 
                          activity.action === 'returned' ? 'bg-green-500' : 'bg-gray-500'
                        }`} />
                        <div>
                          <p className="font-medium text-sm">
                            {activity.bookTitle} borrowed by {activity.memberName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(activity.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                        {activity.action === 'active' ? 'Borrowed' : 
                         activity.action === 'returned' ? 'Returned' : activity.action}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <div className="px-4 lg:px-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common library management tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a href="/dashboard/books" className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <Book className="h-8 w-8 text-blue-500" />
                    <div>
                      <h3 className="font-medium">Manage Books</h3>
                      <p className="text-sm text-muted-foreground">Add, edit, or remove books</p>
                    </div>
                  </div>
                </a>
                <a href="/dashboard/members" className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <Users className="h-8 w-8 text-green-500" />
                    <div>
                      <h3 className="font-medium">Manage Members</h3>
                      <p className="text-sm text-muted-foreground">Register and manage students</p>
                    </div>
                  </div>
                </a>
                <a href="/dashboard/loans" className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <RotateCcw className="h-8 w-8 text-purple-500" />
                    <div>
                      <h3 className="font-medium">Manage Loans</h3>
                      <p className="text-sm text-muted-foreground">Issue and return books</p>
                    </div>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}