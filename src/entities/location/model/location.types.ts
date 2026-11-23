export type LocationId =
  // Split region
  | 'split'
  | 'kastela'
  | 'solin'
  | 'trogir'
  | 'podstrana'
  | 'omis'
  // Zagreb region
  | 'zagreb'
  | 'velika-gorica'
  | 'samobor'
  | 'zapresic'
  | 'sveta-nedelja'
  | 'dugo-selo';

export type Location = {
  id: LocationId;
  label: string;
  /** Locative with preposition for headings, e.g. "у Спліті" */
  labelIn: string;
};

export type RegionId = 'split' | 'zagreb';

/** A main city with its nearby towns; selecting a region selects all of its towns. */
export type Region = {
  id: RegionId;
  /** e.g. "Спліт і околиці" */
  label: string;
  /** The main city, listed first. */
  mainTown: LocationId;
  /** All towns of the region, main city first. */
  towns: readonly LocationId[];
};

/** Location filter selection: a whole region or a single town. */
export type Place = { kind: 'region'; id: RegionId } | { kind: 'town'; id: LocationId };
