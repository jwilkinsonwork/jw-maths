// Deleting sign-in accounts (step 1's deletion rules): when a student is deleted, their code accounts
// (stu_<id>, par_<id>); when a staff member is deleted, the account their row was tied to.
// Call after the database rows are gone. A leftover account gets nothing anyway: start_request finds no row for it.
// The 90-day sweep after a subscription ends (step 7) uses this too.
export async function deleteSignInAccounts(auth, { students = [], staffUids = [] } = {}) {
  const uids = [...students.flatMap((id) => [`stu_${id}`, `par_${id}`]), ...staffUids.filter(Boolean)];
  let deleted = 0;
  const errors = [];
  for (let i = 0; i < uids.length; i += 1000) {
    const r = await auth.deleteUsers(uids.slice(i, i + 1000));
    deleted += r.successCount;
    errors.push(...r.errors.map((e) => ({ uid: uids[i + e.index], message: e.error?.message })));
  }
  return { deleted, errors };
}
