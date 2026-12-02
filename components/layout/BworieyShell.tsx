"use client";

import React from "react";
import type { Bundle } from "@/lib/data";
import {
  mapBundleIdentity,
  mapBundleNavigation,
  mapBundleProjects,
  mapBundleSocialLinks,
} from "@/lib/portfolio-mappers";
import { ThemeProvider } from "../editorial/ThemeContext";
import { MotionProvider } from "../motion/MotionProvider";
import { ScrollProgress } from "../motion/ScrollProgress";
import { CustomCursor } from "../motion/CustomCursor";
import { SmoothScrollProvider } from "../motion/SmoothScrollProvider";
import { CommandPalette } from "./CommandPalette";
import { DottedCanvas } from "../collage";
import { Navigation } from "./Navigation";
import { Footer } from "../sections/Footer";

interface BworieyShellProps {
  bundle?: Bundle;
  children: React.ReactNode;
  showNav?: boolean;
  showFooter?: boolean;
}

export function BworieyShell({
  bundle,
  children,
  showNav = true,
  showFooter = true,
}: BworieyShellProps) {
  const identity = mapBundleIdentity(bundle);
  const navItems = mapBundleNavigation(bundle);
  const socialLinks = mapBundleSocialLinks(bundle);
  const projects = mapBundleProjects(bundle, { allowFallback: true });

  return (
    <ThemeProvider>
      <MotionProvider>
        <SmoothScrollProvider>
          <ScrollProgress color="#F05A28" />
          <CustomCursor />
          <CommandPalette projects={projects} ownerEmail={identity.ownerEmail} />
          <DottedCanvas>
            {showNav && (
              <Navigation items={navItems} siteName={identity.siteName} />
            )}
            <main id="main">{children}</main>
            {showFooter && (
              <Footer
                ownerName={identity.ownerName}
                ownerEmail={identity.ownerEmail}
                socialLinks={socialLinks}
                copyrightText={identity.copyrightText}
              />
            )}
          </DottedCanvas>
        </SmoothScrollProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}
