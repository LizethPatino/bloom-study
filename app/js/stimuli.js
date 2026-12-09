/* Study stimuli: the posts, the feed order and the reaction set.
   This is the file to edit to change what participants see.

   10 categories x 4 posts. In each category:
     a, b  shown in the feed AND tested ("old" items)      -> 20
     c     shown in the feed, NOT tested (filler)          -> 10
     d     NOT shown in the feed, tested as a lure ("new") -> 10
   Feed = a+b+c = 30 posts. Test = a+b+d = 30 items (20 old, 10 new),
   matching the original study's 30-post feed and 20/10 test split. */

// [category label, id prefix, base hue, [[title, author, when, body] x4]]
const CATS = [
 ["Art & Craft","art",282,[
  ["Crafting my own dinner plate","Lina McIntosh","2 months ago","Three months of evening classes and I finally threw something I would eat off. The glaze came out patchier than I wanted but I am keeping it."],
  ["Finished my first oil painting","Tomás Beck","3 weeks ago","Took me since September. I repainted the sky four times. Still not sure about the foreground but I have stopped touching it."],
  ["Linocut prints for my sister's wedding","Nadia Oyelaran","5 days ago","Carved forty of these by hand. My wrist hurts. They look better than the printed ones we were quoted for."],
  ["Restored an old wooden chair","Marek Dvorak","1 week ago","Found it in a skip. Sanded it down over two weekends and oiled it. It wobbles slightly but it holds me."]]],
 ["Cooking","cook",22,[
  ["Sourdough that finally did not collapse","Priya Raman","4 days ago","Twelve attempts. The difference was letting it rest overnight in the fridge. The crust cracked properly this time."],
  ["Made fresh pasta without a machine","Dan Whitfield","2 weeks ago","Rolled it with a wine bottle. Took an hour and the kitchen looked destroyed, but it tasted like the real thing."],
  ["First time making dumplings from scratch","Yuki Tanaka","6 days ago","The folding is harder than it looks. About half of them opened in the pot. The surviving ones were excellent."],
  ["Grew enough basil to make pesto","Sofia Marchetti","1 month ago","One windowsill pot, all summer. Finally had enough leaves at once. Worth it."]]],
 ["Learning","learn",210,[
  ["Learned a new Geoguessr trick","Beau Fernandez","28 June","Turns out the bollards tell you the country before anything else does. My average score jumped overnight."],
  ["Finished my first book in German","Clara Hoffmann","1 week ago","Took four months and a lot of dictionary. I understood maybe seventy percent but I got to the end."],
  ["Taught myself to read music at 34","Owen Pryce","3 days ago","Twenty minutes a day since January. I can sight-read simple pieces now, slowly."],
  ["Passed my sign language level 1","Amara Diallo","2 weeks ago","Six months of Tuesday evenings. The exam was mostly conversation and I managed it."]]],
 ["Sports","sport",152,[
  ["Ran 10k without stopping","Jonas Lindqvist","Yesterday","Started in June barely able to do two. Today I just kept going and it happened."],
  ["Climbed my first 6a route","Elena Rossi","4 days ago","Fell off it eleven times over three weeks. Got it clean this morning."],
  ["Swam a mile in open water","Greg Mbeki","1 month ago","Colder than I expected and I sighted badly, but I finished."],
  ["Back on the bike after my injury","Hannah Weiss","5 days ago","Eight months off. Did twenty flat kilometres today and nothing hurt."]]],
 ["Growth","growth",34,[
  ["90 days without hitting snooze","Ivan Petrov","1 week ago","Put the alarm across the room. It is stupid and it works."],
  ["Finally learned to say no at work","Rachel Osei","3 weeks ago","Turned down two projects this month. Nothing bad happened, which surprised me."],
  ["Journalled every day this year","Luca Ferrari","2 days ago","Some entries are one line. The point was not missing a day."],
  ["Cut my phone screen time in half","Mei Chen","6 days ago","Moved every app off the home screen. Down from five hours to just under three."]]],
 ["Business","biz",196,[
  ["Embarking on a new journey","Surinder Pankraz","1 day ago","Handed in my notice yesterday to work on the shop full time. Terrified and relieved in equal measure."],
  ["First paying customer","Tobias Grant","2 weeks ago","Eleven months of building. Forty pounds. I have screenshotted the email."],
  ["Our market stall broke even","Fatima Zahra","4 days ago","Second Saturday and we covered the pitch fee and the ingredients. Slowly."],
  ["Registered the company today","Niall Brennan","3 days ago","It took fifteen minutes online and somehow feels enormous."]]],
 ["Technology","tech",250,[
  ["Launched my first app","Priya Raman","5 days ago","It does one thing: it reminds you to water your plants. Eleven people have downloaded it."],
  ["Built a weather station in the garden","Sam Okonkwo","1 week ago","Raspberry Pi and three sensors. It has been logging every five minutes since Tuesday."],
  ["Rescued my old laptop with Linux","Dmitri Volkov","2 weeks ago","It was unusable on Windows. It boots in twelve seconds now."],
  ["Wrote my first script that actually helps","Ana Lucía Reyes","2 days ago","It renames and sorts the photos off my camera. Saved me an hour this weekend."]]],
 ["Yoga","yoga",104,[
  ["Held crow pose for ten seconds","Jasmine Patel","3 days ago","Been working on it since spring. Ten whole seconds and then I fell on the mat."],
  ["Thirty days of morning practice","Felix Andersen","1 week ago","Only fifteen minutes each time. My back has stopped complaining."],
  ["First headstand against the wall","Noor Haddad","2 weeks ago","Terrifying and then suddenly not. The wall did most of the work."],
  ["Finally touched my toes","Robert Lane","1 month ago","I am fifty-two. It took eight months of stretching."]]],
 ["Research","res",318,[
  ["Submitted my first paper","Ingrid Haugen","6 days ago","Four rewrites and a supervisor with strong opinions. It is out of my hands now."],
  ["Finished transcribing 40 interviews","Kwame Asante","2 days ago","Ninety hours of audio. I can hear my own voice saying mmhm in my sleep."],
  ["My pilot study actually worked","Lucia Moretti","1 week ago","Three participants, no crashes, usable data. Low bar, enormous relief."],
  ["Presented at my first conference","Sarah Kowalski","3 weeks ago","Twelve minutes, shaking hands, and two questions I could answer."]]],
 ["Hobbies","hob",74,[
  ["Finished a 2000-piece puzzle","Martin Sorensen","4 days ago","Six weeks on the dining table. We ate on our laps. Worth it."],
  ["Grew tomatoes on a balcony","Aisha Rahman","2 weeks ago","Four plants, about thirty tomatoes. They taste like actual tomatoes."],
  ["Knitted a jumper that fits","Pete Donnelly","1 week ago","My third attempt. The first two could have housed a family."],
  ["Built a model ship in a bottle","Henrik Olsen","5 days ago","Four months of tweezers and swearing. The mast went up on the first try, somehow."]]]
];

const SLOT = ["a","b","c","d"];
const POSTS = [];
CATS.forEach(([cat, key, hue, items]) => {
  items.forEach(([title, who, when, body], i) => {
    POSTS.push({
      id: `${key}-${SLOT[i]}`, cat, key,
      hue: (hue + i * 9) % 360,
      title, who, when, body,
      inFeed: i < 3,     // a, b, c
      inTest: i !== 2    // a, b, d
    });
  });
});

/* Fixed feed order, identical for every participant and both conditions,
   as in the original. No two consecutive posts share a category and the
   three posts of a category are at least 8 apart, so a category is not
   remembered as one block. Generated with seed 15376. */
const FEED_ORDER = [
  "res-a", "growth-a", "sport-a", "tech-a", "biz-a", "hob-a", "cook-a", "yoga-a", "art-a", "learn-a",
  "growth-b", "res-b", "sport-b", "hob-b", "cook-b", "tech-b", "yoga-b", "biz-b", "learn-b", "art-b",
  "res-c", "sport-c", "hob-c", "growth-c", "yoga-c", "cook-c", "tech-c", "art-c", "learn-c", "biz-c"
];
const FEED_POSTS = FEED_ORDER.map(id => POSTS.find(p => p.id === id));
if (FEED_POSTS.length !== 30 || FEED_POSTS.some(p => !p)) {
  throw new Error("feed order does not match the post set");
}
const TEST_POSTS = POSTS.filter(p => p.inTest);

/* Reaction labels are the paper's own wording. The stored value is always
   the first entry; the optional third is only how the label is drawn (a
   soft hyphen so the long one breaks as "Congratu-/lations!"). */
const REACTIONS = [
  ["Like","👍"],
  ["Congratulations!","🎉","Congratu­lations!"],
  ["Inspiring!","💡"],
  ["Love it!","❤️"]
];

/* Photographs live in app/img/<post-id>.jpg. A few were saved under a
   different stem; each post tries its own name, then the alias, then
   falls back to a drawn illustration, so a missing file never shows as a
   broken image. Set USE_PHOTOS to false to force illustrations. */
const USE_PHOTOS = true;
const IMG_ALIAS = { biz:"bissu", res:"resea", hob:"hobb" };

// One glyph per category, used only for the fallback illustration.
const GLYPH = {
  art:'<circle cx="12" cy="12" r="8"/><circle cx="9.5" cy="9.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.5" cy="9.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="9.5" cy="14.5" r="1.4" fill="currentColor" stroke="none"/>',
  cook:'<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-1 1-1.5 1-2.5M12 6.5c0-1 1-1.5 1-2.5M15 7c0-1 1-1.5 1-2.5"/>',
  learn:'<path d="M12 6c-2-1.5-4.5-1.5-7-1v12c2.5-.5 5-.5 7 1 2-1.5 4.5-1.5 7-1V5c-2.5-.5-5-.5-7 1z"/><path d="M12 6v13"/>',
  sport:'<path d="M3 19l6-9 3.5 5L15 11l6 8z"/><circle cx="17" cy="5.5" r="2"/>',
  growth:'<path d="M12 20V9"/><path d="M12 9c0-3 2-5 5-5 0 3-2 5-5 5z"/><path d="M12 13c0-3-2-5-5-5 0 3 2 5 5 5z"/>',
  biz:'<path d="M5 10h14v9H5z"/><path d="M4 10l1.8-4h12.4L20 10"/><path d="M10 19v-5h4v5"/>',
  tech:'<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M10.5 18h3"/>',
  yoga:'<circle cx="12" cy="5.5" r="2.2"/><path d="M12 8v5"/><path d="M5 19c2-3.5 4.5-5 7-5s5 1.5 7 5"/><path d="M6.5 11.5 12 13l5.5-1.5"/>',
  res:'<path d="M10 3v6.5L5 19h14l-5-9.5V3"/><path d="M9 3h6"/><path d="M7.6 14h8.8"/>',
  hob:'<path d="M5 5h5a2 2 0 1 1 4 0h5v5a2 2 0 1 0 0 4v5h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 1 0-4z"/>'
};
