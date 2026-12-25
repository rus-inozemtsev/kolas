import {
  type Change,
  type ExchangeAnswer,
  type ExchangeRequest,
  NO_ACCESS,
  type Rejection,
  type Row,
  type ScopeNews,
} from "./protocol";

/** Largest number of rows of one scope in an answer. */
const PAGE_SIZE = 2000;

/** Access of a product to its data. */
export interface ServerAdapter<User> {
  /** Returns the scopes that are available to a user. */
  listScopes(user: User): Promise<string[]>;
  /**
   * Applies a change and returns the code of the error if the change is not accepted.
   * One transaction has to check the access, skip a change that was applied earlier and save the change.
   * A rejected change is not remembered, so that its repetition gets the same answer.
   * A deletion is rejected if the record has a revision that is later than the base of the deletion
   * and does not come from the changes listed in it.
   */
  apply(user: User, change: Change): Promise<string | null>;
  /** Returns the revision of a scope, or null if the scope does not exist. */
  readRevision(scope: string): Promise<number | null>;
  /**
   * Returns the rows whose revisions are after the first border and not after the second one.
   * The rows are in the order of the revisions, and their number is not more than the limit.
   * The deleted rows are necessary only if the first border is not zero.
   */
  readRows(
    scope: string,
    after: number,
    upTo: number,
    limit: number,
  ): Promise<Row[]>;
}

/**
 * Reads the news of a scope.
 *
 * - remembers the revision of the scope before it reads the rows
 * - starts from the beginning if the device does not know the scope or knows a later revision
 * - returns one part of the rows and tells whether there are more
 */
async function readNews<User>(
  adapter: ServerAdapter<User>,
  id: string,
  cursor: number | undefined,
): Promise<ScopeNews | null> {
  const last = await adapter.readRevision(id);
  if (last === null) {
    return null;
  }
  const isReset = cursor === undefined || cursor > last;
  const after = isReset ? 0 : cursor;
  const rows =
    after === last
      ? []
      : await adapter.readRows(id, after, last, PAGE_SIZE + 1);
  const page = rows.slice(0, PAGE_SIZE);
  const hasMore = rows.length > PAGE_SIZE;
  return {
    id,
    isReset,
    hasMore,
    rows: page,
    revision: hasMore ? (page.at(-1)?.revision ?? last) : last,
  };
}

/**
 * Answers an exchange.
 *
 * - applies the changes one by one in the order of the device
 * - rejects the changes in the scopes that are not available to the user
 * - reads the list of the scopes after the changes and returns the news of each scope
 */
export async function answerExchange<User>(
  adapter: ServerAdapter<User>,
  user: User,
  { changes, cursors }: ExchangeRequest,
): Promise<ExchangeAnswer> {
  const rejected: Rejection[] = [];
  if (changes.length > 0) {
    const available = new Set(await adapter.listScopes(user));
    for (const change of changes) {
      const error = available.has(change.scope)
        ? await adapter.apply(user, change)
        : NO_ACCESS;
      if (error) {
        rejected.push({ id: change.id, error });
      }
    }
  }
  const news = await Promise.all(
    (await adapter.listScopes(user)).map((id) =>
      readNews(adapter, id, cursors[id]),
    ),
  );
  return { rejected, scopes: news.filter((item) => item !== null) };
}
