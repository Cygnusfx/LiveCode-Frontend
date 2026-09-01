export type DocumentRole = "OWNER" | "EDITOR" | "VIEWER";

export interface DocumentSummary {
  id: string;
  title: string;
  roomId: string;
  updatedAt: string;
  role: DocumentRole;
  ownerEmail: string;
}

export interface DocumentDetail extends DocumentSummary {
  createdAt: string;
  ownerId: string;
}

export interface UserInfo {
  username: string;
  email: string;
  color: string;
  avatarUrl: string | null;
}

export interface AppUser {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
}

export interface InviteMemberBody {
  email: string;
  role: "EDITOR" | "VIEWER";
}

export interface MembershipDto {
  id: string;
  documentId: string;
  userId: string;
  role: DocumentRole;
}

export interface MemberDto {
  userId: string;
  email: string;
  role: DocumentRole;
  avatarUrl: string;
  username: string;
}

export interface InviteResult {
  email: string;
  success: boolean;
  message?: string;
}
