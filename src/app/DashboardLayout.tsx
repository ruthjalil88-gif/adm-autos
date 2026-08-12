"use client";

import React, { useState, useEffect } from "react";
import { Layout, Menu, Button, Avatar, Dropdown, Typography, Drawer } from "antd";
import {
  DashboardOutlined,
  TeamOutlined,
  CarOutlined,
  ToolOutlined,
  FileTextOutlined,
  DollarOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BoxPlotOutlined,
  CrownOutlined,
} from "@ant-design/icons";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const baseMenuItems = [
  { key: "/", icon: <DashboardOutlined />, label: "Inicio" },
  { key: "/clientes", icon: <TeamOutlined />, label: "Clientes" },
  { key: "/vehiculos", icon: <CarOutlined />, label: "Vehículos" },
  { key: "/tecnicos", icon: <ToolOutlined />, label: "Técnicos" },
  { key: "/materiales", icon: <BoxPlotOutlined />, label: "Materiales" },
  { key: "/ordenes", icon: <FileTextOutlined />, label: "Órdenes" },
  { key: "/facturas", icon: <DollarOutlined />, label: "Facturas" },
  { key: "/usuarios", icon: <UserOutlined />, label: "Usuarios" },
];

const adminMenuItems = [
  { key: "/owner", icon: <CrownOutlined />, label: "Gerencia" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const userMenu = {
    items: [
      { key: "perfil", icon: <UserOutlined />, label: user?.nombre },
      { type: "divider" as const },
      { key: "logout", icon: <LogoutOutlined />, label: "Cerrar sesión", danger: true },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === "logout") logout();
    },
  };

  const onMenuClick = (key: string) => {
    router.push(key);
    if (isMobile) setDrawerOpen(false);
  };

  const menuItems = user?.rol === "ADMIN"
    ? [...adminMenuItems, ...baseMenuItems]
    : baseMenuItems;

  const menuComponent = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[pathname]}
      items={menuItems}
      onClick={({ key }) => onMenuClick(key)}
      style={{ background: "#7f1d1d" }}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {isMobile ? (
        <>
          <Header
            style={{
              padding: "0 12px",
              background: "#7f1d1d",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "sticky",
              top: 0,
              zIndex: 100,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Button
                type="text"
                icon={<MenuUnfoldOutlined />}
                onClick={() => setDrawerOpen(true)}
                style={{ color: "#fff", fontSize: 18 }}
              />
              <Text strong style={{ color: "white", fontSize: 16 }}>
                <img src="/boltop.jpeg" alt="BOLTOP" style={{ height: 52, objectFit: "contain" }} />
              </Text>
            </div>
            <Dropdown menu={userMenu} placement="bottomRight">
              <div style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                <Avatar size={28} icon={<UserOutlined />} style={{ background: "#dc2626" }} />
              </div>
            </Dropdown>
          </Header>
          <Drawer
            title={<img src="/boltop.jpeg" alt="BOLTOP" style={{ height: 52, objectFit: "contain" }} />}
            placement="left"
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            width={260}
            styles={{ body: { padding: 0 } }}
          >
            {menuComponent}
          </Drawer>
          <Content style={{ margin: 12, padding: 12, background: "#fff", borderRadius: 8, minHeight: 280 }}>
            {children}
          </Content>
        </>
      ) : (
        <>
          <Sider trigger={null} collapsible collapsed={collapsed} theme="dark" style={{ background: "#7f1d1d" }}>
            <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center", padding: collapsed ? 0 : "0 8px" }}>
              <img
                src="/boltop.jpeg"
                alt="BOLTOP"
                style={{ maxHeight: collapsed ? 36 : 60, maxWidth: "100%", objectFit: "contain" }}
              />
            </div>
            {menuComponent}
          </Sider>
          <Layout>
            <Header
              style={{
                padding: "0 16px",
                background: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              }}
            >
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
              />
              <Dropdown menu={userMenu} placement="bottomRight">
                <div style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                  <Avatar icon={<UserOutlined />} />
                  <Text>{user?.nombre}</Text>
                </div>
              </Dropdown>
            </Header>
            <Content style={{ margin: 24, padding: 24, background: "#fff", borderRadius: 8, minHeight: 280 }}>
              {children}
            </Content>
          </Layout>
        </>
      )}
    </Layout>
  );
}
