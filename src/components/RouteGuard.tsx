"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { routes, unlistedRoutes, protectedRoutes } from "@/resources";
import { Flex, Spinner, Button, Heading, Column, PasswordInput } from "@once-ui-system/core";
import NotFound from "@/app/not-found";

interface RouteGuardProps {
	children: React.ReactNode;
}

const dynamicRoutes = ["/blog", "/work", "/lab"] as const;

function isRouteEnabled(pathname: string | null) {
  if (!pathname) return false;
  if (pathname in unlistedRoutes) {
    return unlistedRoutes[pathname as keyof typeof unlistedRoutes];
  }
  if (pathname in routes) {
    return routes[pathname as keyof typeof routes];
  }
  return dynamicRoutes.some((route) => pathname.startsWith(route) && routes[route]);
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const pathname = usePathname();
  // Worked out synchronously so ordinary pages render on the server, with their
  // content and structured data in the HTML. Only protected routes wait for a check.
  const routeEnabled = isRouteEnabled(pathname);
  const isPasswordRequired = Boolean(
    pathname && protectedRoutes[pathname as keyof typeof protectedRoutes],
  );
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(isPasswordRequired);

  // Reset the auth state when the route changes (adjusting state during render).
  const [checkedPath, setCheckedPath] = useState(pathname);
  if (checkedPath !== pathname) {
    setCheckedPath(pathname);
    setIsAuthenticated(false);
    setLoading(isPasswordRequired);
  }

  useEffect(() => {
    if (!isPasswordRequired) return;
    let cancelled = false;
    fetch("/api/check-auth")
      .then((response) => {
        if (!cancelled && response.ok) setIsAuthenticated(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, isPasswordRequired]);

  const handlePasswordSubmit = async () => {
    const response = await fetch("/api/authenticate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (response.ok) {
      setIsAuthenticated(true);
      setError(undefined);
    } else {
      setError("Incorrect password");
    }
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!routeEnabled) {
    return <NotFound />;
  }

  if (isPasswordRequired && !isAuthenticated) {
    return (
      <Column paddingY="128" maxWidth={24} gap="24" center>
        <Heading align="center" wrap="balance">
          This page is password protected
        </Heading>
        <Column fillWidth gap="8" horizontal="center">
          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            errorMessage={error}
          />
          <Button onClick={handlePasswordSubmit}>Submit</Button>
        </Column>
      </Column>
    );
  }

  return <>{children}</>;
};

export { RouteGuard };
