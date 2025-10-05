"use client";

import dynamic from "next/dynamic";
import { MiniAppProvider } from "@neynar/react";
import { AuthProvider } from "~/contexts/AuthContext";

const WagmiProvider = dynamic(
  () => import("~/components/providers/WagmiProvider"),
  {
    ssr: false,
  }
);

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider>
      <MiniAppProvider analyticsEnabled={true}>
        <AuthProvider>{children}</AuthProvider>
      </MiniAppProvider>
    </WagmiProvider>
  );
}
