/** PostgreSQL confirmed by the user; MongoDB and SQLite examples supported by local project source. */
export const databaseExperience = {
  title: "Databases",
  summary: "I studied relational and document databases at school, and applied SQLite in Solace and MongoDB at Brightest.",
  preview: "SQL & NoSQL",
  skills: [],
  source: "/blog/ninth-week-at-brightest",
  groups: [
    {
      title: "Relational",
      databases: [
        { name: "PostgreSQL", detail: "Coursework with relational data, tables and SQL." },
        { name: "MySQL", detail: "Relational databases and SQL in my school curriculum." },
        {
          name: "SQLite",
          detail: "Local storage for Solace’s training data, school deadlines, books and manga.",
          href: "https://github.com/Prometheus1993/solace-os/tree/main/backend/data/src/db",
          linkLabel: "Solace’s data layer",
        },
      ],
    },
    {
      title: "Non-relational",
      databases: [
        {
          name: "MongoDB",
          detail: "Test configurations and repositories in the Brightest code generator, including the move from a JSON store to MongoDB.",
          href: "/work/brightest",
          linkLabel: "Brightest project",
        },
      ],
    },
  ],
} as const;
