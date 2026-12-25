/** Fields of a record. The library does not read them. */
export type Fields = Record<string, unknown>;

/**
 * Types of a change. An update contains only the fields that the user changed.
 * A restoration returns a deleted record with the given fields and does nothing if the record exists.
 */
export const CHANGE_TYPES = ["create", "update", "delete", "restore"] as const;

/** Type of a change. */
export type ChangeType = (typeof CHANGE_TYPES)[number];

/** Change of one record that the user made on a device. */
export interface Change {
  /** Identifier by which the server recognizes a repeated change. */
  id: string;
  type: ChangeType;
  /** Identifier of the scope, the part of the data to which the user has access as a whole. */
  scope: string;
  /** Kind of the record. */
  kind: string;
  /** Identifier of the record inside its scope and kind. */
  record: string;
  fields: Fields;
  /** Time of the change on the device, in milliseconds. */
  createdAt: number;
  /** Revision of the scope that the device knew when the user made the change. */
  base?: number;
  /** Identifiers of the earlier changes of the record that the server had not confirmed at that time. */
  after?: string[];
}

/** State of a record on the server. */
export interface Row {
  kind: string;
  id: string;
  /** Number of the last change of the record. It is unique inside the scope. */
  revision: number;
  /** Fields of the record, or null if the record is deleted. */
  fields: Fields | null;
}

/** Request for an exchange. */
export interface ExchangeRequest {
  /** Identifier of the user to whom the data on the device belongs. */
  account: string;
  changes: Change[];
  /** Last known revision of each scope on the device. */
  cursors: Record<string, number>;
}

/** Change that the server did not accept. */
export interface Rejection {
  id: string;
  /** Code of the reason. */
  error: string;
}

/** News of one scope. */
export interface ScopeNews {
  id: string;
  /** Revision up to which the device knows the scope after the answer. */
  revision: number;
  /** Tells whether the rows replace everything that the device knows about the scope. */
  isReset: boolean;
  /** Tells whether the server has more rows for the next exchange. */
  hasMore: boolean;
  rows: Row[];
}

/** Answer to an exchange. A scope that is not in the answer is no longer available to the user. */
export interface ExchangeAnswer {
  rejected: Rejection[];
  scopes: ScopeNews[];
}

/** Largest number of changes in one exchange. */
export const MAX_CHANGES = 100;

/** Error code of a change in a scope that is not available to the user. */
export const NO_ACCESS = "no_access";

/** Error code of a change of a record that is deleted or unknown. */
export const NOT_FOUND = "not_found";

/** Error code of a deletion of a record that has a change unknown to the device. */
export const CHANGED = "changed";
