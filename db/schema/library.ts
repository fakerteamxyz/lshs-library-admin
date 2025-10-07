import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const book = sqliteTable("book", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    author: text("author").notNull(),
    isbn: text("isbn").unique(),
    category: text("category").notNull(),
    status: text("status").notNull().default("available"),
    totalCopies: integer("total_copies").notNull().default(1),
    availableCopies: integer("available_copies").notNull().default(1),
    publishedYear: integer("published_year"),
    publisher: text("publisher"),
    description: text("description"),
    coverImage: text("cover_image"),
    createdAt: text("created_at").$defaultFn(() => new Date().toISOString()).notNull(),
    updatedAt: text("updated_at").$defaultFn(() => new Date().toISOString()).notNull(),
});

export const member = sqliteTable("member", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    studentId: text("student_id").unique().notNull(),
    grade: text("grade").notNull(),
    status: text("status").notNull().default("active"),
    phone: text("phone"),
    address: text("address"),
    membershipDate: text("membership_date").$defaultFn(() => new Date().toISOString()).notNull(),
    createdAt: text("created_at").$defaultFn(() => new Date().toISOString()).notNull(),
    updatedAt: text("updated_at").$defaultFn(() => new Date().toISOString()).notNull(),
});

export const loan = sqliteTable("loan", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    bookId: text("book_id").notNull().references(() => book.id, { onDelete: "cascade" }),
    memberId: text("member_id").notNull().references(() => member.id, { onDelete: "cascade" }),
    borrowDate: text("borrow_date").$defaultFn(() => new Date().toISOString()).notNull(),
    dueDate: text("due_date").notNull(),
    returnDate: text("return_date"),
    status: text("status").notNull().default("active"),
    lateFee: integer("late_fee").default(0),
    notes: text("notes"),
    createdAt: text("created_at").$defaultFn(() => new Date().toISOString()).notNull(),
    updatedAt: text("updated_at").$defaultFn(() => new Date().toISOString()).notNull(),
});

export const loanHistory = sqliteTable("loan_history", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    loanId: text("loan_id").notNull().references(() => loan.id, { onDelete: "cascade" }),
    action: text("action").notNull(),
    actionDate: text("action_date").$defaultFn(() => new Date().toISOString()).notNull(),
    notes: text("notes"),
    performedBy: text("performed_by").references(() => member.id, { onDelete: "set null" }),
});