/** Shared copy for the map landmark and About, grounded in Solace's committed Docker configuration. */
export const dockerExperience = {
  title: "Infrastructure",
  summary: "I learned Linux in my studies and use Docker Compose to run Solace with its own data storage.",
  preview: "Containers & Compose",
  coursework: ["Linux", "Docker"],
  skills: [
    "A multi-stage Dockerfile for Solace’s Node API and React interface.",
    "Docker Compose to configure and start the application.",
    "A named volume to keep SQLite data between container runs.",
  ],
  source: "https://github.com/Prometheus1993/solace-os/blob/main/compose.yaml",
  dockerfile: "https://github.com/Prometheus1993/solace-os/blob/main/Dockerfile",
} as const;
