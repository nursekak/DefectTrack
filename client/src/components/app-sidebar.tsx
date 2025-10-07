import { Building2, FileText, BarChart3, Settings, Home, AlertTriangle, Users } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Главная",
    url: "/",
    icon: Home,
    roles: ['admin', 'manager', 'engineer', 'observer'],
  },
  {
    title: "Дефекты",
    url: "/defects",
    icon: AlertTriangle,
    roles: ['admin', 'manager', 'engineer', 'observer'],
  },
  {
    title: "Проекты",
    url: "/projects",
    icon: Building2,
    roles: ['admin', 'manager', 'engineer', 'observer'],
  },
  {
    title: "Отчёты",
    url: "/reports",
    icon: BarChart3,
    roles: ['admin', 'manager'],
  },
  {
    title: "Пользователи",
    url: "/users",
    icon: Users,
    roles: ['admin'],
  },
  {
    title: "Документация",
    url: "/docs",
    icon: FileText,
    roles: ['admin', 'manager', 'engineer', 'observer'],
  },
  {
    title: "Настройки",
    url: "/settings",
    icon: Settings,
    roles: ['admin', 'manager', 'engineer', 'observer'],
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  // Фильтруем элементы меню в зависимости от роли пользователя
  const visibleMenuItems = menuItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Навигация</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
