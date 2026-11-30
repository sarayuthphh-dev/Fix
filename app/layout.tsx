import type { Metadata } from "next";
import "./globals.css";
import "./portal.css";
import "./readability.css";
import "./line.css";
import "./reports.css";
import "./staff.css";
export const metadata: Metadata = { title: "CAD Support | ระบบแจ้งปัญหาการใช้งานโปรแกรม", description: "พื้นที่แจ้งปัญหา ติดตามสถานะ และจัดการการใช้งานโปรแกรมกรมตรวจบัญชีสหกรณ์", icons: {icon: "/favicon.svg"} };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="th"><body>{children}</body></html>; }
