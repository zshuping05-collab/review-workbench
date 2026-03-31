export type LiteratureItem = {
  id: string;
  title: string;
  doi: string | null;
  pmid: string | null;
  year: number | null;
  abstract: string | null;
  sourceType: string;
  importStatus: string;
  createdAt: Date;
};

export type LiteratureListResponse = {
  items: LiteratureItem[];
};
