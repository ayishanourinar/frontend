import { BoardState } from "@/app/types";

export const SEED_BOARD: BoardState = {
  columns: [
    {
      id: "col-1",
      name: "Backlog",
      cards: [
        {
          id: "card-001",
          title: "Set up CI/CD pipeline",
          details:
            "Configure GitHub Actions to run tests and deploy on merge to main. Include staging environment.",
        },
        {
          id: "card-002",
          title: "Design system documentation",
          details:
            "Document color tokens, typography scale, and spacing guidelines for the design system.",
        },
        {
          id: "card-003",
          title: "Accessibility audit",
          details:
            "Run axe-core on all pages and fix WCAG 2.1 AA violations before launch.",
        },
      ],
    },
    {
      id: "col-2",
      name: "To Do",
      cards: [
        {
          id: "card-004",
          title: "User onboarding flow",
          details:
            "Build the three-step onboarding wizard that guides new users through initial setup.",
        },
        {
          id: "card-005",
          title: "Email notification templates",
          details:
            "Create HTML email templates for welcome, password reset, and weekly digest emails.",
        },
        {
          id: "card-006",
          title: "API rate limiting",
          details:
            "Implement token bucket rate limiting on all public API endpoints. Limit to 100 req/min per IP.",
        },
      ],
    },
    {
      id: "col-3",
      name: "In Progress",
      cards: [
        {
          id: "card-007",
          title: "Dashboard analytics charts",
          details:
            "Integrate Chart.js to render line and bar charts for the main analytics dashboard.",
        },
        {
          id: "card-008",
          title: "Search indexing",
          details:
            "Set up Elasticsearch index for full-text search across projects and cards.",
        },
      ],
    },
    {
      id: "col-4",
      name: "Review",
      cards: [
        {
          id: "card-009",
          title: "Database migration scripts",
          details:
            "Write and test migration scripts for the schema changes in v2.0. Needs peer review before merging.",
        },
        {
          id: "card-010",
          title: "Payment integration",
          details:
            "Stripe checkout and webhook handlers. PR open — awaiting security review from the platform team.",
        },
      ],
    },
    {
      id: "col-5",
      name: "Done",
      cards: [
        {
          id: "card-011",
          title: "Authentication module",
          details:
            "JWT-based auth with refresh tokens. Supports email/password and OAuth via Google.",
        },
        {
          id: "card-012",
          title: "Project scaffolding",
          details:
            "Next.js app with TypeScript, Tailwind CSS, ESLint, and Vitest configured.",
        },
        {
          id: "card-013",
          title: "Database schema design",
          details:
            "Finalized PostgreSQL schema with indexes and foreign key constraints. Migration file committed.",
        },
      ],
    },
  ],
};
