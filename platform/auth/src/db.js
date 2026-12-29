// The only module that talks to PostgreSQL.
//   withAccount(account, fn): a transaction for a signed-in student, parent or staff member. The first statement is
//     start_request(account), which finds the school, role and person from the account and sets the school for this
//     transaction. fn gets them (ctx) and a client that can only run queries. Nothing here takes a school id.
//     hold: true, for giving a live-lesson pass: it waits for any change of access going on in the school, then checks the
//     account again, and any such change waits until this has finished (migration 0019).
//   passesToRemove(most, fn): the live-lesson passes to remove, in every school (ids only). fn removes them from the live
//     database; if it fails, they stay on the list.
//   schoolsInLessons(), forSchool(school, fn): for the once-a-minute check on taught lessons, which has no signed-in person.
//     The schools with students in lessons today, and a transaction for one of them. No request can use it (migration 0020).
//   forMarking(school, student, fn): the same, for saving a teacher's marking that the once-a-minute check finds unsaved. The
//     school may have nobody in a lesson any more (migration 0022).
//   withConsole(account, fn): the same for the company console (console_request), on the company role.
//   codeSignIn / staffSignIn: the sign-in checks, before anyone is signed in (no school set; they run the
//     database's own sign-in functions).
import pg from "pg";

export class NotSignedIn extends Error {
  constructor(reason) {
    super(`Not signed in (${reason}).`);
    this.reason = reason;
  }
}

export function makeDb({ appUrl, companyUrl, audit } = {}) {
  let appPool = null;
  let companyPool = null;
  const app = () => {
    if (!appPool) {
      if (!appUrl) throw new Error("No database connection for the school sites (APP_DATABASE_URL).");
      appPool = new pg.Pool({ connectionString: appUrl, max: 10 });
    }
    return appPool;
  };
  const company = () => {
    if (!companyPool) {
      if (!companyUrl) throw new Error("No database connection for the company console (COMPANY_DATABASE_URL).");
      companyPool = new pg.Pool({ connectionString: companyUrl, max: 5 });
    }
    return companyPool;
  };

  // runs fn in one transaction after `start` has set who is asking; rolls back on any error
  async function transaction(pool, start, fn) {
    const client = await pool.connect();
    let began = false;
    try {
      await client.query("begin");
      began = true;
      const ctx = Object.freeze(await start(client));
      // the handler gets queries only: no release, no connection settings
      const q = {
        query: async (...args) => {
          const r = await client.query(...args);
          if (audit && ctx.kind) await audit(client, args[0], ctx);
          return r;
        },
      };
      const out = await fn(ctx, q);
      // after a query has failed, PostgreSQL answers "commit" by undoing everything. If the handler has passed over the failure,
      // nobody must be told it worked
      if ((await client.query("commit")).command !== "COMMIT") throw new Error("Nothing was saved: a query had failed.");
      return out;
    } catch (e) {
      if (began) await client.query("rollback").catch(() => {});
      if (e.code === "28000") throw new NotSignedIn(e.hint || "refused");
      throw e;
    } finally {
      client.release();
    }
  }

  return {
    // account: { uid, authTime } from a verified Firebase sign-in, and nothing else
    withAccount(account, fn, { hold = false } = {}) {
      return transaction(app(), async (client) => {
        const start = async () => (await client.query("select * from start_request($1, $2)", [account.uid, account.authTime])).rows[0];
        let r = await start();
        if (hold) {
          await client.query("select live_hold()");
          r = await start();
        }
        return { kind: r.kind, schoolId: r.school_id, personId: r.person_id, role: r.role, uid: account.uid };
      }, fn);
    },

    async passesToRemove(most, fn) {
      return transaction(app(), async () => ({}), async (_, q) => {
        const rows = (await q.query("select * from live_passes_to_remove($1)", [most])).rows;
        if (!rows.length) return 0;
        await fn(rows);
        await q.query("select live_passes_removed($1)", [rows.map((r) => r.id)]);
        return rows.length;
      });
    },

    async schoolsInLessons() {
      return (await app().query("select * from schools_in_lessons() as id")).rows.map((r) => r.id);
    },
    forSchool(school, fn) {
      return transaction(app(), async (client) => {
        await client.query("select start_school_job($1)", [school]);
        return { kind: "job", schoolId: school };
      }, (_, q) => fn(q));
    },

    forMarking(school, student, fn) {
      return transaction(app(), async (client) => {
        await client.query("select start_marking_job($1, $2)", [school, student]);
        return { kind: "job", schoolId: school };
      }, fn);
    },

    // the same, for finishing a shared board that a teacher saved (migration 0025). Only for a school that has a saved copy of it
    forBoard(school, board, fn) {
      return transaction(app(), async (client) => {
        await client.query("select start_board_job($1, $2)", [school, board]);
        return { kind: "job", schoolId: school };
      }, (_, q) => fn(q));
    },
    // every night, in every school: saved boards past their last day. -> how many
    async clearOldBoards() { return Number((await app().query("select clear_old_saved_boards() as n")).rows[0].n); },

    // account: { uid, authTime, secondStep } from a verified Firebase sign-in
    withConsole(account, fn) {
      return transaction(company(), async (client) => {
        const id = (await client.query("select console_request($1, $2, $3) as id", [account.uid, account.authTime, !!account.secondStep])).rows[0].id;
        return { kind: "company", companyUserId: id, uid: account.uid };
      }, fn);
    },

    async codeSignIn(code, device, network, browser) {
      return (await app().query("select * from code_sign_in($1, $2, $3, $4)", [code, device, network, browser])).rows[0];
    },

    async staffSignIn({ uid, provider, email, emailVerified, org, accountId, bind, network, browser }) {
      return (await app().query("select * from staff_sign_in($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        [uid, provider, email, emailVerified, org, accountId ?? null, bind, network, browser])).rows[0];
    },

    async end() {
      await Promise.all([appPool && appPool.end(), companyPool && companyPool.end()]);
      appPool = companyPool = null;
    },
  };
}
