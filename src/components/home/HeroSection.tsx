"use client";

import React, { useEffect, useState } from "react";
import {
  Heading,
  Flex,
  Text,
  RevealFx,
  Column,
  Badge,
} from "@once-ui-system/core";

import { MorphingText } from "./MorphingText";
import { home } from "@/resources";
import { Companies } from "./Companies";

// Counter animation component
const AnimatedCounter = React.memo(
  ({
    end,
    duration = 2000,
    suffix = "",
  }: {
    end: number;
    duration?: number;
    suffix?: string;
  }) => {
    const [count, setCount] = useState(0);
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
      if (hasAnimated) return;

      let startTime: number | null = null;
      let animationFrame: number;

      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);

        setCount(Math.floor(progress * end));

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          setHasAnimated(true);
        }
      };

      animationFrame = requestAnimationFrame(animate);

      return () => {
        if (animationFrame) {
          cancelAnimationFrame(animationFrame);
        }
      };
    }, [end, duration, hasAnimated]);

    return (
      <>
        {count}
        {suffix}
      </>
    );
  },
);

type BadgeStyle = {
  position: React.CSSProperties;
  delay: number;
  background: "brand-strong" | "brand-alpha-weak" | "accent-alpha-weak" | "info-alpha-weak";
  onBackground: "brand-strong" | "neutral-strong";
  border: string;
  rotate: number;
};

// Positions, colours and tilt of the six floating badges. Their words come from
// `home.badges` in resources/content.js.
const badgeStyles: BadgeStyle[] = [
  { position: { top: "10%", left: "5%" }, delay: 0.2, background: "brand-strong", onBackground: "brand-strong", border: "--brand-border-strong", rotate: -8 },
  { position: { top: "15%", right: "5%" }, delay: 0.8, background: "accent-alpha-weak", onBackground: "neutral-strong", border: "--accent-border-strong", rotate: 7 },
  { position: { top: "40%", left: "8%" }, delay: 1, background: "info-alpha-weak", onBackground: "neutral-strong", border: "--info-border-strong", rotate: -6 },
  { position: { top: "40%", right: "10%" }, delay: 1.2, background: "brand-alpha-weak", onBackground: "neutral-strong", border: "--brand-border-strong", rotate: 4 },
  { position: { bottom: "18%", left: "12%" }, delay: 1.4, background: "accent-alpha-weak", onBackground: "neutral-strong", border: "--accent-border-strong", rotate: -5 },
  { position: { bottom: "15%", right: "8%" }, delay: 2, background: "brand-alpha-weak", onBackground: "neutral-strong", border: "--brand-border-strong", rotate: 6 },
];

const withBreaks = (text: string) =>
  text.split("\n").map((line, i, all) => (
    <React.Fragment key={i}>
      {line}
      {i < all.length - 1 && <br />}
    </React.Fragment>
  ));

type Stat = { value: number | "lab"; suffix?: string; label: string };

export function HeroSection({ labCount = 0 }: { labCount?: number }) {
  const badges: string[] = home.badges ?? [];
  const stats = ((home.stats ?? []) as Stat[])
    .map((stat) => ({ ...stat, value: stat.value === "lab" ? labCount : stat.value }))
    .filter((stat) => stat.value > 0);

  return (
    <>
      <Column
        fillWidth
        gap="m"
        style={{
          position: "relative",
          minHeight: "calc(100vh - 160px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "visible",
          padding: "2rem 1rem",
        }}
      >
        {/* Floating badges */}
        {badges.slice(0, badgeStyles.length).map((text, index) => {
          const style = badgeStyles[index];
          return (
            <div
              key={text}
              className="floating-badge"
              aria-hidden="true"
              style={{
                position: "absolute",
                ...style.position,
                zIndex: 3,
                animationDelay: `${style.delay === 0.2 ? 0 : style.delay}s`,
              }}
            >
              <RevealFx translateY="20" delay={style.delay}>
                <Badge
                  background={style.background}
                  paddingX="s"
                  paddingY="s"
                  onBackground={style.onBackground}
                  textVariant="label-default-s"
                  style={{
                    transform: `rotate(${style.rotate}deg)`,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    border: `2px solid var(${style.border})`,
                  }}
                >
                  {withBreaks(text)}
                </Badge>
              </RevealFx>
            </div>
          );
        })}

        {/* Main Content */}
        <Column
          maxWidth="xl"
          fillWidth
          gap="l"
          style={{ position: "relative", zIndex: 2 }}
        >
          {/* Animated greeting */}
          <RevealFx translateY="8" fillWidth horizontal="center">
            <Text
              variant="heading-default-l"
              onBackground="neutral-medium"
              align="center"
              style={{
                fontWeight: 500,
                letterSpacing: "0.02em",
              }}
            >
              Hey, I'm
            </Text>
          </RevealFx>

          {/* Large bold centered title with morphing text */}
          <RevealFx translateY="4" delay={0.1} fillWidth horizontal="center">
            <Heading
              wrap="balance"
              align="center"
              style={{
                fontSize: "clamp(2rem, 10vw, 8rem)",
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
              }}
            >
              <MorphingText
                texts={[
                  "RAMLA",
                  "STRATEGIST",
                  "CREATOR",
                  "BUILDER",
                  "STORYTELLER",
                ]}
                initialDelay={5000}
                style={{
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  lineHeight: "inherit",
                  letterSpacing: "inherit",
                  textTransform: "inherit",
                }}
              />
            </Heading>
          </RevealFx>

          {/* Stats Counter */}
          {stats.length > 0 && (
            <RevealFx translateY="4" delay={0.4} horizontal="center">
              <Flex
                gap="32"
                horizontal="center"
                paddingBottom="32"
                wrap
                style={{ maxWidth: "900px" }}
              >
                {stats.map((stat) => (
                  <Flex key={stat.label} vertical="center" horizontal="center" gap="4">
                    <Text
                      variant="heading-strong-xl"
                      onBackground="brand-strong"
                      align="center"
                      style={{ fontSize: "2.5rem", fontWeight: 900 }}
                    >
                      <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                    </Text>
                    <Text
                      variant="body-default-s"
                      onBackground="neutral-medium"
                      align="center"
                      style={{ fontWeight: 500 }}
                    >
                      {withBreaks(stat.label)}
                    </Text>
                  </Flex>
                ))}
              </Flex>
            </RevealFx>
          )}

          {/* Brands and Projects Section */}
          <Companies />
        </Column>
      </Column>

      <style jsx global>{`
        /* Floating animation for badges */
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        /* Apply floating animation to all badge parent divs */
        .floating-badge {
          animation: float 3s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .floating-badge {
            animation: none;
          }
        }

        /* Hide extra badges on mobile, show only 4 key badges */
        @media (max-width: 768px) {
          .floating-badge {
            display: none;
          }
          .floating-badge:nth-child(1),
          .floating-badge:nth-child(2),
          .floating-badge:nth-child(5),
          .floating-badge:nth-child(6) {
            display: block;
          }
        }
      `}</style>
    </>
  );
}
