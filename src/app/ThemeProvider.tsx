"use client";

import React from "react";
import { ConfigProvider } from "antd";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#dc2626",
          colorInfo: "#dc2626",
          colorLink: "#dc2626",
          borderRadius: 6,
        },
        components: {
          Menu: {
            darkItemSelectedBg: "#dc2626",
            darkItemHoverBg: "#991b1b",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
