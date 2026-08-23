import React, { useState } from "react";
import { Menu, Bell } from "lucide-react";
import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  onCreateDocument: () => void;
}

export default function DashboardLayout({
  children,
  onCreateDocument,
}: DashboardLayoutProps): React.JSX.Element {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-primary">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onCreateDocument={onCreateDocument}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar — hamburger only visible on mobile, bell always top-right */}
        <header className="flex items-center justify-between border-b border-line px-4 py-3 md:justify-end md:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-1.5 text-stone-600 hover:bg-islight md:hidden"
            aria-label="Open menu"
          >
            <Menu size={20} color="#C8C1B7" />
          </button>

          <button
            className="relative rounded-md p-1.5 text-stone-500 transition-colors hover:bg-islight hover:text-stone-800"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={19} color="#C8C1B7" />
          </button>
        </header>

        <main className="flex-1 px-4 py-8 md:px-8">
          <div className="mx-auto w-full max-w-4xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
