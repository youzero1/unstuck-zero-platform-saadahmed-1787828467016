import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { cn } from "@/lib/utils";

interface NavLinkCompatProps extends Omit<ComponentProps<typeof Link>, "className" | "children"> {
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
  end?: boolean;
  children?: ReactNode;
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkCompatProps>(
  ({ className, activeClassName, pendingClassName: _pendingClassName, to, end, children, ...props }, ref) => {
    const location = useLocation();
    const target = typeof to === "string" ? to : String(to);
    const isActive = end
      ? location.pathname === target
      : location.pathname === target || location.pathname.startsWith(`${target}/`);

    return (
      <Link ref={ref} to={to} className={cn(className, isActive && activeClassName)} {...props}>
        {children}
      </Link>
    );
  },
);

NavLink.displayName = "NavLink";

export { NavLink };
