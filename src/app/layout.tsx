import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import "@/resources/custom.css";
import "@/resources/site.css";
import { Analytics } from "@vercel/analytics/next";

import classNames from "classnames";

import { Column, Flex, Meta } from "@once-ui-system/core";
import { RouteGuard, Providers } from "@/components";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { baseURL, fonts, style, dataStyle, home } from "@/resources";

import { Metadata } from "next";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Flex
      suppressHydrationWarning
      as="html"
      lang="en"
      fillWidth
      className={classNames(
        fonts.heading.variable,
        fonts.body.variable,
        fonts.label.variable,
        fonts.code.variable
      )}
    >
      <head>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const root = document.documentElement;
                  
                  // Set defaults from config
                  const config = ${JSON.stringify({
                    brand: style.brand,
                    accent: style.accent,
                    neutral: style.neutral,
                    solid: style.solid,
                    "solid-style": style.solidStyle,
                    border: style.border,
                    surface: style.surface,
                    transition: style.transition,
                    scaling: style.scaling,
                    "viz-style": dataStyle.variant,
                  })};
                  
                  // Apply default values
                  Object.entries(config).forEach(([key, value]) => {
                    root.setAttribute('data-' + key, value);
                  });

                  // Dark by default; a theme the visitor picked with the toggle wins.
                  const savedTheme = localStorage.getItem('data-theme');
                  root.setAttribute(
                    'data-theme',
                    savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : ${JSON.stringify(style.theme === "light" ? "light" : "dark")}
                  );

                  // Apply any saved style overrides
                  Object.keys(config).forEach(key => {
                    const value = localStorage.getItem('data-' + key);
                    if (value) {
                      root.setAttribute('data-' + key, value);
                    }
                  });

                  // Lets CSS hide reveal-on-scroll content only when JS will show it again.
                  root.setAttribute('data-js', '');
                } catch (e) {
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              })();
            `,
          }}
        />
      </head>
      <Providers>
        <Column
          suppressHydrationWarning
          as="body"
          background="page"
          fillWidth
          style={{ minHeight: "100vh" }}
          margin="0"
          padding="0"
          horizontal="center"
        >
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          <Flex
            as="main"
            id="main"
            tabIndex={-1}
            zIndex={0}
            fillWidth
            horizontal="center"
            flex={1}
            className="site-main"
          >
            <Flex horizontal="center" fillWidth minHeight="0">
              <RouteGuard>
                {children}

                <Analytics />
              </RouteGuard>
            </Flex>
          </Flex>
          <SiteFooter />
        </Column>
      </Providers>
    </Flex>
  );
}
