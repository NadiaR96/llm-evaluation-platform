import { cn } from "@/lib/utils";

type TableProps = {
  className?: string;
  children: React.ReactNode;
};

export function Table({ className, children }: Readonly<TableProps>) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse text-sm", className)}>{children}</table>
    </div>
  );
}

export function Th({ children, className }: Readonly<TableProps>) {
  return (
    <th className={cn("border-b border-[var(--line)] px-3 py-2 text-left font-semibold", className)}>{children}</th>
  );
}

export function Td({ children, className }: Readonly<TableProps>) {
  return <td className={cn("border-b border-[var(--line)] px-3 py-2 align-top", className)}>{children}</td>;
}
