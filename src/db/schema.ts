import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const weddingSettings = pgTable("wedding_settings", {
  id: serial("id").primaryKey(),
  monogram: text("monogram").notNull().default("A | S"),
  groomNickname: text("groom_nickname").notNull(),
  groomFullname: text("groom_fullname").notNull(),
  groomParents: text("groom_parents").notNull(),
  groomPhoto: text("groom_photo").notNull(),
  groomIg: text("groom_ig").notNull().default(""),
  brideNickname: text("bride_nickname").notNull(),
  brideFullname: text("bride_fullname").notNull(),
  brideParents: text("bride_parents").notNull(),
  bridePhoto: text("bride_photo").notNull(),
  brideIg: text("bride_ig").notNull().default(""),
  heroPhoto: text("hero_photo").notNull(),
  closingPhoto: text("closing_photo").notNull(),
  audioUrl: text("audio_url").notNull(),
  quoteArabic: text("quote_arabic").notNull(),
  quoteText: text("quote_text").notNull(),
  quoteSource: text("quote_source").notNull(),
  openingGreeting: text("opening_greeting").notNull(),
  closingText: text("closing_text").notNull(),
  countdownTarget: text("countdown_target").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  waBubbleText: text("wa_bubble_text").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const weddingEvents = pgTable("wedding_events", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  eventDate: text("event_date").notNull(),
  timeRange: text("time_range").notNull(),
  venueName: text("venue_name").notNull(),
  address: text("address").notNull(),
  mapsUrl: text("maps_url").notNull(),
  mapsEmbedUrl: text("maps_embed_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const itineraryItems = pgTable("itinerary_items", {
  id: serial("id").primaryKey(),
  timeLabel: text("time_label").notNull(),
  title: text("title").notNull(),
  iconKey: text("icon_key").notNull().default("sparkles"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const galleryPhotos = pgTable("gallery_photos", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  caption: text("caption").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const digitalGifts = pgTable("digital_gifts", {
  id: serial("id").primaryKey(),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  accountHolder: text("account_holder").notNull(),
  giftType: text("gift_type").notNull().default("bank"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const rsvpWishes = pgTable("rsvp_wishes", {
  id: serial("id").primaryKey(),
  rsvpCode: text("rsvp_code").notNull().unique(),
  guestName: text("guest_name").notNull(),
  origin: text("origin").notNull().default(""),
  attendance: text("attendance").notNull(),
  guestCount: integer("guest_count").notNull().default(1),
  message: text("message").notNull(),
  sentViaWa: boolean("sent_via_wa").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const guestInvitations = pgTable("guest_invitations", {
  id: serial("id").primaryKey(),
  guestCode: text("guest_code").notNull().unique(),
  guestName: text("guest_name").notNull(),
  whatsappNumber: text("whatsapp_number").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type WeddingSettings = typeof weddingSettings.$inferSelect;
export type WeddingEvent = typeof weddingEvents.$inferSelect;
export type ItineraryItem = typeof itineraryItems.$inferSelect;
export type GalleryPhoto = typeof galleryPhotos.$inferSelect;
export type DigitalGift = typeof digitalGifts.$inferSelect;
export type RsvpWish = typeof rsvpWishes.$inferSelect;
export type GuestInvitation = typeof guestInvitations.$inferSelect;
