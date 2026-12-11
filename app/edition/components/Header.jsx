"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header({ onNavigate }) {
  return (
    <header className="flex items-center justify-between bg-white text-black border-b border-gray-200 shadow-sm dark:bg-gray-800 dark:text-white dark:border-gray-700 px-6 py-3 h-16 fixed w-full z-30">
      <div className="flex items-center ml-0 md:ml-56"></div>

      <Button
        variant="destructive"
        size="sm"
        asChild
        className="bg-red-600 hover:bg-red-700"
      >
        <Link
          href="/dashboard/blogs"
          onClick={onNavigate}
          className="flex items-center"
        >
          <ArrowLeft className="mr-0 h-4 w-4" />
          Regresar
        </Link>
      </Button>
    </header>
  );
}
