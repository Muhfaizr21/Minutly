import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface UserPageHeaderProps {
  readonly breadcrumb: string;
  readonly title: string;
  readonly description: string;
  readonly actions?: React.ReactNode;
}

export function UserPageHeader({
  breadcrumb,
  title,
  description,
  actions,
}: UserPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-1 flex items-center gap-1 text-[11px] font-medium text-gray-400"
        >
          <Link href="/dashboard" className="hover:text-[#F26522] transition-colors">
            Workspace
          </Link>
          <ChevronRight size={12} />
          <span className="font-semibold text-gray-600">{breadcrumb}</span>
        </nav>
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          {title}
        </h1>
        <p className="mt-0.5 text-xs text-gray-500">{description}</p>
      </div>

      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
