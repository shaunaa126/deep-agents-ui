"use client";

import { createContext, useContext, useMemo, ReactNode } from "react";
import { Client } from "@langchain/langgraph-sdk";
import { useSession } from "next-auth/react";

interface ClientContextValue {
  client: Client;
}

const ClientContext = createContext<ClientContextValue | null>(null);

interface ClientProviderProps {
  children: ReactNode;
  deploymentUrl: string;
  apiKey: string;
  authToken?: string;
}

export function ClientProvider({
  children,
  deploymentUrl,
  apiKey,
  authToken,
}: ClientProviderProps) {
  const { data: session, status } = useSession();
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true";
  
  const client = useMemo(() => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    
    if (apiKey) {
      headers["X-Api-Key"] = apiKey;
    }
    
    // In dev mode, use authToken from config/env; otherwise use session token
    if (isDevMode) {
      if (authToken) {
        headers["Authorization"] = `Bearer ${authToken}`;
        console.log("[ClientProvider] Dev mode: Authorization header set from config/env");
      } else {
        console.log("[ClientProvider] Dev mode: No auth token provided");
      }
    } else {
      if (session?.token) {
        headers["Authorization"] = `Bearer ${session.token}`;
        console.log("[ClientProvider] Authorization header set from session");
      } else {
        console.log("[ClientProvider] No session token available, status:", status);
      }
    }
    
    return new Client({
      apiUrl: deploymentUrl,
      defaultHeaders: headers,
    });
  }, [deploymentUrl, apiKey, session?.token, authToken, status, isDevMode]);

  const value = useMemo(() => ({ client }), [client]);

  return (
    <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
  );
}

export function useClient(): Client {
  const context = useContext(ClientContext);

  if (!context) {
    throw new Error("useClient must be used within a ClientProvider");
  }
  return context.client;
}
