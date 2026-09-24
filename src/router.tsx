import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface RouterContextType {
  path: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextType>({
  path: typeof window !== "undefined" ? window.location.pathname : "/",
  navigate: () => {},
});

export function useRouter() {
  return useContext(RouterContext);
}

export function Router({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(
    typeof window !== "undefined" ? window.location.pathname || "/" : "/"
  );

  useEffect(() => {
    const handlePopState = () => {
      setPath(window.location.pathname || "/");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (to: string) => {
    if (typeof window === "undefined") return;
    if (to === path) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.history.pushState({}, "", to);
    setPath(to);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function Link({
  to,
  children,
  className,
  style,
  onClick,
  ...props
}: {
  to: string;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  [key: string]: any;
}) {
  const { navigate } = useRouter();

  return (
    <a
      href={to}
      className={className}
      style={style}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && to.startsWith("/")) {
          e.preventDefault();
          navigate(to);
          onClick?.();
        }
      }}
      {...props}
    >
      {children}
    </a>
  );
}
