export interface HarborRepository {
  id: number;
  name: string;
  url: string;
}

export interface HarborActivity {
  repositories: HarborRepository[] | null;
  departures: { sha: string; repositoryId: number }[] | null;
}
