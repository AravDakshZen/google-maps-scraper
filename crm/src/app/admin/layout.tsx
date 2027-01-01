import React from "react";
import "@/components/apollo/tokens.css";
import { ApolloShell } from "@/components/apollo/ApolloShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ApolloShell>{children}</ApolloShell>;
}
