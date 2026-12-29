"use client";

import React, { createContext, useContext } from "react";

export interface AuthShellUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl?: string | null;
  educationLevel?: string;
}

const AuthShellContext = createContext<AuthShellUser | null>(null);

export function AuthShellProvider({
  user,
  children,
}: {
  user: AuthShellUser | null;
  children: React.ReactNode;
}) {
  return <AuthShellContext.Provider value={user}>{children}</AuthShellContext.Provider>;
}

export function useAuthShellUser(): AuthShellUser | null {
  return useContext(AuthShellContext);
}
