# AGENTS.md — New Stars Project Guidelines

## Project Identity
- **Project name:** New Stars
- **Tagline:** Build What's Next.
- **Positioning:** Premium software development and digital product studio
- **Brand personality:** Premium, Futuristic, Technical, Innovative, Trustworthy, Human, Startup-focused, Sophisticated

## Design Principles
- Avoid generic IT-company templates
- Avoid generic SaaS landing page aesthetics
- Avoid excessive glassmorphism
- Avoid excessive neon or glow effects
- Avoid gaming/cyberpunk aesthetics
- Avoid crypto aesthetic
- Avoid stock 3D astronauts or generic rotating spheres
- Avoid excessive gradients or particle overload
- Aim for editorial, art-directed layouts with strong visual hierarchy

## Technology Standards
- Use real Three.js / React Three Fiber for all 3D (never fake 3D with CSS)
- Use GSAP + ScrollTrigger for advanced scroll animation
- Use Lenis for smooth scroll
- Use Motion (Framer Motion) for component-level animation
- TypeScript is mandatory — no `any` types without justification
- Prefer reusable, composable components

## Code Quality
- Never leave broken code committed
- Always run `npm run build` after major implementation
- Verify the browser after major changes
- Do not claim something works without checking it
- Check browser console for errors before reporting completion
- Fix all TypeScript and build errors before stopping

## Content Integrity
- Do not invent clients, awards, partnerships, testimonials, or business metrics
- Do not use placeholder lorem ipsum in final builds
- Only use real, approved copy

## Performance
- Use refs for frame-based animation values (never React state in animation loops)
- Use stable Three.js objects; avoid unnecessary re-creation
- Apply device-aware quality reduction for mobile
- Reasonable particle counts — do not sacrifice performance for visual effects

## Accessibility
- Implement semantic HTML throughout
- Keyboard navigation must work for all interactive elements
- Provide accessible focus states
- Maintain WCAG AA contrast ratios
- Respect `prefers-reduced-motion` — reduce or disable camera movement, particles, and scroll animation when active

## Error Handling
- Three.js / WebGL must never be able to blank the entire page
- Always provide a graceful WebGL fallback (static constellation background)
- Content must remain usable without WebGL

## Responsive
- Test at: 1440, 1280, 1024, 768, 390, 375px
- Full 3D experience on desktop
- Simplified / reduced 3D on mobile (fewer particles, less camera movement)
- No horizontal overflow at any breakpoint
