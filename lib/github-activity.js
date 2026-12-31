// Public activity only. No token, private APIs, or third-party analytics.
const USER = 'maroki01';
const PROFILE = 'https://github.com/MAROKI01';
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const SHA = /^[a-f0-9]{40}$/i;
const trivial = /^(?:merge\b|revert\b|chore(?:\b|\()|docs(?:\b|\()|style(?:\b|\()|(?:update|fix|edit)\s+(?:readme|typo|formatting|whitespace|license)(?:\b|\.)|initial commit\b|wip\b)/i;
const clean = (value, limit=85) => String(value || '').split(/[\r\n]/)[0].replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,limit);
const sameUser = value => String(value || '').toLowerCase() === USER;

async function github(path, fetcher) {
  const response = await fetcher('https://api.github.com' + path, {
    headers: {Accept:'application/vnd.github+json', 'User-Agent':'Noureddine-Portfolio-Public-Activity'},
    signal: AbortSignal.timeout(4500)
  });
  if (!response.ok) throw new Error('GitHub response ' + response.status);
  return response.json();
}

export async function getActivity(fetcher = fetch) {
  const events = await github('/users/MAROKI01/events/public?per_page=100', fetcher);
  if (!Array.isArray(events)) throw new Error('Unexpected GitHub activity');
  const valid = events.filter(e => e.public === true && sameUser(e.actor?.login) && REPO.test(e.repo?.name || '') && Number.isFinite(Date.parse(e.created_at)));
  valid.sort((a,b) => Date.parse(b.created_at)-Date.parse(a.created_at));
  const entries = [], seen = new Set();
  const pushes=valid.filter(e => e.type==='PushEvent' && e.repo.name.toLowerCase()!=='maroki01/portfolio' && SHA.test(e.payload?.head || '')).slice(0,5);
  const commits = new Map(await Promise.all(pushes.map(async e => {
    const path='/repos/'+e.repo.name+'/commits/'+e.payload.head;
    try {return [e.payload.head, await github(path,fetcher)];}
    catch {return [e.payload.head,null];}
  })));
  for (const event of valid) {
    if (entries.length >= 4) break;
    const fullName = event.repo.name, name = fullName.split('/')[1], key = fullName.toLowerCase();
    if (seen.has(key)) continue;
    const p = event.payload || {}, base = 'https://github.com/' + fullName;
    let action, detail, url = base;
    if (event.type === 'PublicEvent' && sameUser(fullName.split('/')[0])) {
      action='Newly public'; detail='Repository now public';
    } else if (event.type === 'CreateEvent' && p.ref_type === 'repository' && sameUser(fullName.split('/')[0])) {
      action='New repository'; detail='New repository published';
    } else if (event.type === 'ReleaseEvent' && p.action === 'published') {
      action='Release'; detail=clean(p.release?.name || p.release?.tag_name || 'New release');
      if (p.release?.tag_name) url=base+'/releases/tag/'+encodeURIComponent(p.release.tag_name);
    } else if (event.type === 'PullRequestEvent' && p.action === 'closed' && p.pull_request?.merged && sameUser(p.pull_request?.user?.login) && Number.isInteger(p.number)) {
      action='Contribution'; detail=clean(p.pull_request.title);
      if (!detail) continue;
      url=base+'/pull/'+p.number;
    } else if (event.type === 'PushEvent' && key !== 'maroki01/portfolio' && SHA.test(p.head || '') && commits.has(p.head)) {
      // Exclude routine self-referential portfolio tweaks and unrelated merge commits.
      try {
        const commit = commits.get(p.head);
        if (!commit) continue;
        const message = clean(commit.commit?.message);
        if (!sameUser(commit.author?.login) || !message || trivial.test(message)) continue;
        const stats = commit.stats;
        if (stats && stats.total < 5) continue;
        action = sameUser(fullName.split('/')[0]) ? 'Updated' : 'Contribution';
        detail=message; url=base+'/commit/'+p.head;
      } catch { continue; }
    } else continue;
    seen.add(key);
    entries.push({name,action,detail,url,date:event.created_at});
  }
  return {items:entries, profile:PROFILE, checkedAt:new Date().toISOString()};
}
