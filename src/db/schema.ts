import { relations } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// SRS §16 defines User(id, username, email, password, createdAt). The shape
// below diverges to match Better Auth's required layout: password lives in the
// `account` table, `username` is not used, and emailVerified/image/updatedAt
// are added. Reverting would rip out the working auth stack with no product
// benefit; treat this as a documented necessary deviation.
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

// SRS §16: Profile(id, userId, skill, service, availability, bio, rating).
//
// DEVIATION FROM SRS: `skill` and `service` are stored as `text[]` arrays
// (`skills`, `services`) instead of singular text. The SRS user stories (§9,
// §11) consistently refer to "skills" and "services" in the plural and the
// discovery UI (TagInput on onboarding + edit profile) already captures
// multi-value input. Treating this as a documented product deviation — the
// SRS §16 column shorthand is respected in concept (one field per dimension),
// but stored multi-value.
//
// createdAt/updatedAt are operational metadata not called out by the SRS but
// required in practice.
export const profile = pgTable(
  "profile",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    intent: text("intent").default("both").notNull(),
    skills: text("skills").array().notNull(),
    services: text("services").array().notNull(),
    paymentPreference: text("payment_preference").default("either").notNull(),
    budgetNote: text("budget_note"),
    availability: text("availability").notNull(),
    bio: text("bio").notNull(),
    rating: numeric("rating", { precision: 3, scale: 2 }).default("0").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("profile_userId_idx").on(table.userId)],
);

// SRS §16: Review(id, profileId, reviewerId, comment, rating).
// createdAt added so the profile page can sort reviews deterministically.
export const review = pgTable(
  "review",
  {
    id: text("id").primaryKey(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    reviewerId: text("reviewer_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    comment: text("comment").notNull(),
    rating: integer("rating").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("review_profile_idx").on(table.profileId),
    index("review_reviewer_idx").on(table.reviewerId),
    check("review_rating_range", sql`${table.rating} BETWEEN 1 AND 5`),
  ],
);

// SRS §16: Message(id, senderId, receiverId, content, timestamp).
//
// Two documented extensions beyond SRS:
//   - `reply_to_message_id` — nullable self-reference so a reply can quote the
//     message it's answering (WhatsApp-style).
//   - `read_at` — nullable timestamp set when the recipient opens the thread.
//     Required to power a live "unread" badge; SRS §16 has no readAt field but
//     it's a load-bearing UX primitive that doesn't change the core entity
//     shape.
export const message = pgTable(
  "message",
  {
    id: text("id").primaryKey(),
    senderId: text("sender_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    receiverId: text("receiver_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
    readAt: timestamp("read_at"),
    // Self-reference: a nullable pointer to the message being replied to.
    // `onDelete: set null` so deleting the quoted original just drops the
    // reference, leaving the reply intact.
    replyToMessageId: text("reply_to_message_id"),
  },
  (table) => [
    index("message_sender_idx").on(table.senderId),
    index("message_receiver_idx").on(table.receiverId),
    index("message_timestamp_idx").on(table.timestamp),
    foreignKey({
      columns: [table.replyToMessageId],
      foreignColumns: [table.id],
      name: "message_reply_to_message_id_message_id_fk",
    }).onDelete("set null"),
  ],
);

// SRS §16: Request(id, senderId, receiverId, type, note, status, timestamp).
// FLOW-DIAGRAM.md §4 constrains status transitions to pending → accepted|declined.
export const requestStatus = pgEnum("request_status", [
  "pending",
  "accepted",
  "declined",
]);

export const request = pgTable(
  "request",
  {
    id: text("id").primaryKey(),
    senderId: text("sender_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    receiverId: text("receiver_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    note: text("note").notNull(),
    status: requestStatus("status").default("pending").notNull(),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
  },
  (table) => [
    index("request_sender_idx").on(table.senderId),
    index("request_receiver_idx").on(table.receiverId),
  ],
);

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  profile: one(profile),
  sentMessages: many(message, { relationName: "messageSender" }),
  receivedMessages: many(message, { relationName: "messageReceiver" }),
  sentRequests: many(request, { relationName: "requestSender" }),
  receivedRequests: many(request, { relationName: "requestReceiver" }),
  authoredReviews: many(review),
}));

export const profileRelations = relations(profile, ({ one, many }) => ({
  user: one(user, {
    fields: [profile.userId],
    references: [user.id],
  }),
  reviews: many(review),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const reviewRelations = relations(review, ({ one }) => ({
  profile: one(profile, {
    fields: [review.profileId],
    references: [profile.id],
  }),
  reviewer: one(user, {
    fields: [review.reviewerId],
    references: [user.id],
  }),
}));

export const messageRelations = relations(message, ({ one }) => ({
  sender: one(user, {
    fields: [message.senderId],
    references: [user.id],
    relationName: "messageSender",
  }),
  receiver: one(user, {
    fields: [message.receiverId],
    references: [user.id],
    relationName: "messageReceiver",
  }),
}));

export const requestRelations = relations(request, ({ one }) => ({
  sender: one(user, {
    fields: [request.senderId],
    references: [user.id],
    relationName: "requestSender",
  }),
  receiver: one(user, {
    fields: [request.receiverId],
    references: [user.id],
    relationName: "requestReceiver",
  }),
}));
