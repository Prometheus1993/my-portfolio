---
name: Workspace OS — Antwerp Desktop
description: A dark city, expressive type, and graphite project folios.
colors:
  city-ground: "#10141a"
  ink-on-city: "#f1eee7"
  secondary-name: "#c9c6bf"
  amber: "#e0b07c"
  city-muted: "#a8afb6"
  dock: "#181e26"
  window: "#292e30"
  window-idle: "#23282a"
  chrome: "#1f2426"
  chrome-focused: "#252a2c"
  window-ink: "#e9e5dc"
  window-muted: "#b9c0c2"
  window-border: "#666f70"
  window-border-idle: "#4b5254"
  window-scrollbar: "#7a8588"
  media-ink: "#f4efe5"
  action: "#d4c3aa"
  action-ink: "#242b2e"
typography:
  display:
    fontFamily: "Oswald, sans-serif"
    fontSize: "clamp(4.5rem, 6.8vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  project:
    fontFamily: "Oswald, sans-serif"
    fontSize: "54px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  heading:
    fontFamily: "Oswald, sans-serif"
    fontSize: "48px"
    fontWeight: 400
    lineHeight: 1.1
  experience:
    fontFamily: "Oswald, sans-serif"
    fontSize: "36px"
    fontWeight: 400
    lineHeight: 1.1
  intro:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(18px, 1.65vw, 23px)"
    lineHeight: 1.4
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "14px"
    lineHeight: 1.625
  action:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "13px"
  caption:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "12px"
  metadata:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "11px"
  dock:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "10px"
  path:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "10px"
rounded:
  window: "12px"
  dock: "14px"
  selected-app: "8px"
  control: "4px"
  media: "3px"
spacing:
  compact: "8px"
  control: "16px"
  folio: "24px"
  content: "28px"
components:
  primary-button:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
  window:
    backgroundColor: "{colors.window}"
    textColor: "{colors.window-ink}"
    rounded: "{rounded.window}"
  selected-app:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.selected-app}"
---

## Overview

Workspace OS is the portfolio homepage. It presents work in dark graphite windows over the Antwerp map. The harbor and AP Hogeschool are the two interactive landmarks. Expressive condensed type, quiet sans-serif copy and restrained desktop chrome carry the same system across every app.

## Colors

Keep the cartographic assets in their original colors. Graphite windows use warm light foregrounds, muted cool captions, sand-colored actions and amber keyboard focus. Media overlays use a dedicated light foreground against their dark backing.

## Typography

Use self-hosted Oswald through Next's font pipeline for the stacked name and app headings. Geist carries reading and controls; Geist Mono is limited to paths and data. The name's maximum size is 6rem. Do not introduce condensed type into long paragraphs.

## Layout

A compact masthead spans the workspace. The name and essential actions occupy the left column; a real Solace screenshot leads the initial project folio at right. Preserve open space for the city between them.

The floating dock is 64px high and sits 18px above the desktop edge. Desktop window bounds reserve 98px so maximize, movement and resize avoid the dock. At 1024px the layout becomes the desktop. Below it, the profile scrolls independently, Explore my city follows Selected work and Experience, and the Solace preview appears inline. The map has its own mobile view. Mobile windows sit below the masthead and above the dock. Mobile pause is 44×44px. The dock contains Solace, Projects, About and Contact.

## Elevation & Depth

Opaque graphite surfaces sit over the map. The active window has a lighter edge and titlebar. Windows cast a soft downward shadow using `0 24px 64px -24px rgb(0 0 0 / 60%)`. The dock uses a translucent dark ground and 16px backdrop blur.

## Shapes

Windows have 12px corners; dock 14px; controls 4px. Media corners are only slightly softened. Avoid repeating rounded cards inside the windows.

## Components

Profile actions are text rows with a fine rule and directional SVG. The initial Solace folio has a large title, project screenshot, caption and one Open project action. The full Solace window contains the demo, repository and release notes. Projects opens that same window.

Window chrome keeps named minimize/maximize/close controls and keyboard movement/resize. Experience uses native disclosures with real evidence. Contact presents a clickable email address, Copy email and LinkedIn. The expandable GitHub activity section links to the latest public project commit and to the GitHub profile.

Blender models of the Noorderplaats campus and the harbor containers are rendered as transparent WebP assets. Each container represents a public repository. Up to two ships replay public commits at any instant along the Scheldt. The motion control pauses both road traffic and ships. Reduced motion keeps the map static.

The map, road traffic, ships and landmarks share a fixed overhead view. The wide framing favors the historic center beside the Scheldt and keeps the harbor and Noorderplaats in view. The campus artwork scales separately from its click and tap target. The direct map preview (`?view=top`) starts with the windows minimized.

Motion: a single name reveal on arrival; 200ms window entrance, 180ms exit; 150–180ms control feedback. Reduced-motion users get a static name and no moving hover treatments. Keep keyboard actions and window controls responsive.

## Do's and Don'ts

- Do preserve the dark Antwerp map and existing content/evidence.
- Do carry the graphite and sand palette into every app, including error and loading states.
- Do keep essential navigation direct and available on touch screens.
- Don't replace actual project images with decorative approximations.
- Don't claim an award, invent credentials, or fabricate project metrics.
- Don't bring back the rejected light blue map ground or generic filled orange hero buttons.
