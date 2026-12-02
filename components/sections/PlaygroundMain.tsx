"use client";

import React from "react";
import type { Bundle } from "@/lib/data";
import {
  mapBundleArticles,
  mapBundleCertificates,
  mapBundleEducations,
  mapBundleExperiences,
  mapBundleIdentity,
  mapBundleNavigation,
  mapBundleProjects,
  mapBundleSections,
  mapBundleSkills,
  mapBundleSocialLinks,
} from "@/lib/portfolio-mappers";
import { ThemeProvider } from "../editorial/ThemeContext";
import { MotionProvider } from "../motion/MotionProvider";
import { BrandPreloader } from "../motion/BrandPreloader";
import { CustomCursor } from "../motion/CustomCursor";
import { ScrollProgress } from "../motion/ScrollProgress";
import { SmoothScrollProvider } from "../motion/SmoothScrollProvider";
import { DottedCanvas } from "../collage";
import { Navigation } from "../layout/Navigation";
import { CommandPalette } from "../layout/CommandPalette";
import { Hero } from "./Hero";
import { About } from "./About";
import { Playground } from "./Playground";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { Certificates } from "./Certificates";
import { Articles } from "./Articles";
import { Contact } from "./Contact";
import { Footer } from "./Footer";

interface PlaygroundMainProps {
  bundle?: Bundle;
  skipPreloader?: boolean;
}

export function PlaygroundMain({ bundle, skipPreloader = false }: PlaygroundMainProps) {
  const identity = mapBundleIdentity(bundle);
  const sections = mapBundleSections(bundle);
  const navItems = mapBundleNavigation(bundle);
  const socialLinks = mapBundleSocialLinks(bundle);

  const activeProjects = mapBundleProjects(bundle, { allowFallback: true });
  const dynamicSkills = mapBundleSkills(bundle);
  const activeExperiences = mapBundleExperiences(bundle, { allowFallback: true });
  const activeEducations = mapBundleEducations(bundle);
  const activeCerts = mapBundleCertificates(bundle, { allowFallback: true });
  const activeArticles = mapBundleArticles(bundle, { allowFallback: !bundle });

  const isVisible = (key: string) => sections[key]?.isVisible !== false;

  return (
    <ThemeProvider>
      <MotionProvider>
        <SmoothScrollProvider>
          {!skipPreloader && <BrandPreloader />}
          <ScrollProgress color="#F05A28" />
          <CustomCursor />
          <CommandPalette projects={activeProjects} ownerEmail={identity.ownerEmail} />
          <DottedCanvas>
            <Navigation items={navItems} siteName={identity.siteName} />
            <main id="main">
              {isVisible("hero") && (
                <Hero
                  ownerName={identity.ownerName}
                  description={sections.hero?.description || identity.heroDescription}
                  resumeUrl={identity.resumeUrl || undefined}
                  avatarUrl={identity.avatarUrl}
                  projectCount={activeProjects.length}
                  certificateCount={activeCerts.length}
                />
              )}
              {isVisible("about") && (
                <About
                  ownerName={identity.ownerName}
                  stats={{
                    projectsCount: activeProjects.length,
                    certificatesCount: activeCerts.length,
                    gpa: "3.54",
                    graduationYear: "2026",
                  }}
                />
              )}
              {isVisible("projects") && <Playground projects={activeProjects} />}
              {isVisible("skills") && (
                <Skills dynamicSkills={dynamicSkills} projects={activeProjects} />
              )}
              {(isVisible("experiences") || isVisible("educations")) && (
                <Experience
                  experiences={activeExperiences}
                  educations={activeEducations}
                />
              )}
              {isVisible("certificates") && (
                <Certificates certificates={activeCerts} />
              )}
              {isVisible("articles") && activeArticles.length > 0 && (
                <Articles articles={activeArticles} />
              )}
              {isVisible("contact") && (
                <Contact
                  ownerEmail={identity.ownerEmail}
                  ownerLocation={identity.ownerLocation}
                />
              )}
            </main>
            {isVisible("footer") && (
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
