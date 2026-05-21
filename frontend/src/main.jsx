import React from "react";
import { createRoot } from "react-dom/client";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { Toaster } from "react-hot-toast";
import "@rainbow-me/rainbowkit/styles.css";
import "./index.css";
import App from "./App";
import { wagmiConfig } from "./lib/wagmi";
import UGFWrapper from "./components/UGFWrapper";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: "#FF6B00",
            accentColorForeground: "white",
            borderRadius: "large",
            fontStack: "system",
          })}
        >
          <UGFWrapper>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  fontFamily: "Poppins, sans-serif",
                  background: "#FFF8F0",
                  border: "1px solid #FF6B00",
                  color: "#1A0800",
                },
              }}
            />
          </UGFWrapper>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);
