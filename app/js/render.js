/* Drawing a post. Shared by the feed and the memory test, so a post looks
   exactly the same in both phases. */

const aliasFor = id => {
  const [pre, suf] = id.split("-");
  return IMG_ALIAS[pre] ? IMG_ALIAS[pre] + "-" + suf : null;
};

function media(p){
  if (!USE_PHOTOS) return illustration(p);
  const alias = aliasFor(p.id);
  const next = alias
    ? `this.onerror=function(){this.outerHTML=window.__illus('${p.id}')};this.src='img/${alias}.jpg'`
    : `this.outerHTML=window.__illus('${p.id}')`;
  return `<img class="media" src="img/${p.id}.jpg" alt="" loading="eager" decoding="async"
    onerror="${next}">`;
}
// Reached from the inline onerror handler above, hence global.
window.__illus = id => illustration(POSTS.find(q => q.id === id));

function illustration(p){
  const h = p.hue, h2 = (h + 34) % 360;
  return `<svg class="media" viewBox="0 0 320 200" role="img" aria-label="Illustration for ${p.title}">
    <defs><linearGradient id="g-${p.id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${h} 58% 88%)"/><stop offset="1" stop-color="hsl(${h2} 48% 76%)"/>
    </linearGradient></defs>
    <rect width="320" height="200" rx="14" fill="url(#g-${p.id})"/>
    <g transform="translate(160 100) scale(3.4) translate(-12 -12)"
       fill="none" stroke="hsl(${h} 46% 34%)" stroke-width="1.5"
       stroke-linecap="round" stroke-linejoin="round" opacity=".62">${GLYPH[p.key]}</g>
  </svg>`;
}

const ICON_LIKE = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 11v9H3v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 5h5a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 16.7 21H7"/></svg>';
const ICON_COMMENT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>';

// withActions: the decorative like/comment icons of the scroll feed.
function postHTML(p, withActions){
  const initials = p.who.split(" ").map(w => w[0]).slice(0,2).join("");
  return `<article class="post">
    <span class="tag">${p.cat}</span>
    <h2 class="ptitle">${p.title}</h2>
    ${media(p)}
    <div class="byline">
      <div class="avatar" style="background:hsl(${p.hue} 42% 52%)">${initials}</div>
      <div><div class="who">${p.who}</div><div class="when">${p.when}</div></div>
    </div>
    <p class="body">${p.body}</p>
    ${withActions ? `<div class="actions">${ICON_LIKE}${ICON_COMMENT}</div>` : ``}
  </article>`;
}

// The brand mark in the slim top bar of every non-feed screen.
const MARK = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 3c2.5 2.6 2.5 5.4 0 8-2.5-2.6-2.5-5.4 0-8z" fill="currentColor"/>
  <path d="M12 21c-2.5-2.6-2.5-5.4 0-8 2.5 2.6 2.5 5.4 0 8z" fill="currentColor" opacity=".55"/>
  <path d="M3 12c2.6-2.5 5.4-2.5 8 0-2.6 2.5-5.4 2.5-8 0z" fill="currentColor" opacity=".75"/>
  <path d="M21 12c-2.6 2.5-5.4 2.5-8 0 2.6-2.5 5.4-2.5 8 0z" fill="currentColor" opacity=".4"/>
</svg>Bloom`;
