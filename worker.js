/* Cloudflare Worker: keyless CORS proxy for the ESPN feeds the bet-tracker
   needs. Deploy this file as a Worker (Workers & Pages -> Create -> paste ->
   Deploy), then paste its URL into the "Worker URL" field on the Predictions
   page and click Save. That unlocks injuries, rest, form, and betting lines
   in the ESPN auto-fill -- everything ESPN refuses to serve cross-origin to
   a static page. Free tier (~100k requests/day) is far more than enough.

   Usage (called by src/espn.js):
     ?kind=standings&sport=football/nfl
     ?kind=schedule&sport=football/nfl&team=26
     ?kind=injuries&sport=football/nfl&team=26
     ?kind=scoreboard&sport=football/nfl
   Only these four whitelisted feeds are proxied -- nothing else. */

const FEEDS = {
  standings: (sport) => 'https://site.web.api.espn.com/apis/v2/sports/' + sport + '/standings',
  teams: (sport) => 'https://site.api.espn.com/apis/site/v2/sports/' + sport + '/teams',
  schedule: (sport, team) => 'https://site.api.espn.com/apis/site/v2/sports/' + sport + '/teams/' + team + '/schedule',
  injuries: (sport, team) => 'https://site.api.espn.com/apis/site/v2/sports/' + sport + '/injuries?team=' + team,
  scoreboard: (sport) => 'https://site.api.espn.com/apis/site/v2/sports/' + sport + '/scoreboard'
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/' && url.pathname !== '/proxy') {
      return new Response('bet-tracker ESPN proxy: use ?kind=standings|schedule|injuries|scoreboard&sport=...&team=...', { status: 200 });
    }
    const kind = url.searchParams.get('kind');
    const sport = url.searchParams.get('sport');
    const team = url.searchParams.get('team');
    const build = FEEDS[kind];
    if (!build || !sport || ((kind === 'schedule' || kind === 'injuries') && !team)) {
      return new Response('bad request: kind=' + kind + ' sport=' + sport + ' team=' + team, { status: 400 });
    }
    const target = build(sport, team);
    const resp = await fetch(target, { headers: { 'User-Agent': 'bet-tracker/1.0' } });
    const body = await resp.text();
    return new Response(body, {
      status: resp.status,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
        'Cache-Control': 'max-age=300'
      }
    });
  }
};
