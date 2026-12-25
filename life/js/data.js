/* Reference lists used around the app. */
/* ---------- Bible: books and chapter counts, in order ---------- */
export const BIBLE = 'Genesis 50|Exodus 40|Leviticus 27|Numbers 36|Deuteronomy 34|Joshua 24|Judges 21|Ruth 4|1 Samuel 31|2 Samuel 24|1 Kings 22|2 Kings 25|1 Chronicles 29|2 Chronicles 36|Ezra 10|Nehemiah 13|Esther 10|Job 42|Psalms 150|Proverbs 31|Ecclesiastes 12|Song of Solomon 8|Isaiah 66|Jeremiah 52|Lamentations 5|Ezekiel 48|Daniel 12|Hosea 14|Joel 3|Amos 9|Obadiah 1|Jonah 4|Micah 7|Nahum 3|Habakkuk 3|Zephaniah 3|Haggai 2|Zechariah 14|Malachi 4|Matthew 28|Mark 16|Luke 24|John 21|Acts 28|Romans 16|1 Corinthians 16|2 Corinthians 13|Galatians 6|Ephesians 6|Philippians 4|Colossians 4|1 Thessalonians 5|2 Thessalonians 3|1 Timothy 6|2 Timothy 4|Titus 3|Philemon 1|Hebrews 13|James 5|1 Peter 5|2 Peter 3|1 John 5|2 John 1|3 John 1|Jude 1|Revelation 22'.split('|').map(s => { const i = s.lastIndexOf(' '); return [s.slice(0, i), +s.slice(i + 1)]; });
export const THEMES = {
  'Peace and anxiety': 'Philippians 4:4-9|Matthew 6:25-34|Psalm 23|Isaiah 41:8-13|John 14:25-31|1 Peter 5:6-11|Psalm 46|Psalm 94:16-19|Isaiah 26:1-4|Matthew 11:25-30|Psalm 27|Colossians 3:12-17|Psalm 55:16-23|2 Timothy 1:3-10|Psalm 121|Mark 4:35-41|Psalm 131|John 16:25-33|Romans 8:31-39|Numbers 6:22-27',
  'Hope': 'Romans 15:1-13|Lamentations 3:19-33|Jeremiah 29:10-14|Psalm 42|Romans 5:1-11|Hebrews 6:13-20|Isaiah 40:27-31|1 Peter 1:3-9|Psalm 130|Romans 8:18-30|Titus 3:3-7|Psalm 62|Ezekiel 37:1-14|2 Corinthians 4:7-18|Hebrews 11:1-16|Psalm 33|Micah 7:7-8|1 Thessalonians 4:13-18|Psalm 71:1-8|Revelation 21:1-7',
  'Who I am in God': 'Psalm 139|Ephesians 1:3-14|Genesis 1:26-31|1 John 3:1-3|Galatians 2:15-21|Ephesians 2:1-10|2 Corinthians 5:14-21|Romans 8:12-17|1 Peter 2:4-10|John 15:1-17|Isaiah 43:1-7|Zephaniah 3:14-20|Colossians 3:1-11|Galatians 3:23-29|John 1:9-14|Psalm 8|Luke 15:11-32|Philippians 3:12-21|1 Corinthians 6:19-20|Jeremiah 1:4-10',
  'Wisdom': 'Proverbs 1|Proverbs 2|Proverbs 3|James 1:1-12|Proverbs 4|1 Kings 3:5-15|Proverbs 8|Ecclesiastes 3:1-15|Psalm 1|Proverbs 9|James 3:13-18|Psalm 90|Proverbs 15|Matthew 7:24-29|Proverbs 16|Colossians 2:1-7|Proverbs 31|1 Corinthians 1:18-31|Psalm 19|Ephesians 5:15-20',
  'Courage': 'Joshua 1:1-9|1 Samuel 17:32-50|Esther 4|Daniel 3|Daniel 6|Psalm 27|Deuteronomy 31:1-8|Acts 4:23-31|Psalm 31|2 Chronicles 20:1-23|Judges 6:11-24|Ephesians 6:10-20|Isaiah 41:8-16|Matthew 14:22-33|1 Corinthians 16:13-14|Psalm 56|Hebrews 13:1-8|Ruth 1|Exodus 14:10-31|Acts 16:22-34',
  'Rest': 'Genesis 2:1-3|Exodus 20:8-11|Psalm 23|Matthew 11:28-30|Mark 6:30-46|Hebrews 4:1-11|Psalm 62|Exodus 33:12-17|1 Kings 19:1-18|Psalm 127|Luke 10:38-42|Isaiah 30:15-18|Psalm 4|Jeremiah 6:16|Psalm 91|Mark 2:23-28|Psalm 116:1-9|Isaiah 58:11-14|Psalm 131|John 15:4-11',
  'Prayer': 'Matthew 6:5-15|Luke 11:1-13|Psalm 5|1 Samuel 1:9-20|Daniel 9:1-19|John 17|Philippians 4:4-7|Luke 18:1-14|Psalm 51|Nehemiah 1|James 5:13-18|Romans 8:26-27|Ephesians 3:14-21|Psalm 86|Mark 14:32-42|Colossians 1:9-14|Psalm 63|1 Thessalonians 5:12-24|Jonah 2|Psalm 145',
  'Gratitude and joy': 'Psalm 100|Psalm 103|Luke 17:11-19|1 Thessalonians 5:16-18|Psalm 136|Philippians 1:3-11|Habakkuk 3:17-19|Psalm 107:1-22|Nehemiah 8:9-12|John 15:9-17|Psalm 30|Colossians 3:15-17|Psalm 16|James 1:2-4|Psalm 34|Isaiah 12|Luke 1:46-55|Psalm 126|Romans 12:9-16|Psalm 150',
  'Forgiveness': 'Matthew 18:21-35|Psalm 32|Ephesians 4:25-32|Luke 7:36-50|Psalm 51|Colossians 3:12-14|Genesis 45:1-15|Luke 15:11-32|1 John 1:5-10|Micah 7:18-20|Matthew 5:21-26|Psalm 103:1-14|John 8:1-11|Romans 12:14-21|Isaiah 1:18-20|Luke 23:32-43|Genesis 50:15-21|Philemon 1|Psalm 130|John 21:15-19'
};

/* ---------- everyday foods, rounded to a usual serving: [name, serving, calories, protein, carbs, fat, fiber, sugar, sodium mg] ---------- */
export const FOODS = `egg|1 large|72|6|0|5|0|0|71
toast|1 slice|80|3|14|1|1|2|140
bagel|1|270|10|53|2|2|6|430
oatmeal|1 cup cooked|160|6|27|3|4|1|10
cereal|1 cup|150|3|32|2|3|9|200
yogurt|1 cup|150|12|17|4|0|15|110
greek yogurt|3/4 cup|120|16|7|3|0|6|60
banana|1|105|1|27|0|3|14|1
apple|1|95|0|25|0|4|19|2
orange|1|65|1|16|0|3|12|0
berries|1 cup|80|1|19|1|5|12|2
grapes|1 cup|104|1|27|0|1|23|3
avocado|1/2|160|2|9|15|7|1|7
rice|1 cup cooked|205|4|45|0|1|0|2
pasta|1 cup cooked|220|8|43|1|3|1|1
noodles|1 cup cooked|220|7|40|3|2|1|10
quinoa|1 cup cooked|222|8|39|4|5|2|13
potato|1 medium|160|4|37|0|4|2|17
sweet potato|1 medium|105|2|24|0|4|7|40
fries|medium|365|4|48|17|4|0|246
chicken|4 oz cooked|185|35|0|4|0|0|85
steak|4 oz cooked|290|29|0|19|0|0|65
ground beef|4 oz cooked|285|29|0|18|0|0|80
salmon|4 oz cooked|235|25|0|14|0|0|70
tuna|1 can|130|28|0|1|0|0|320
shrimp|4 oz cooked|112|27|0|0|0|0|125
tofu|1/2 cup|180|20|4|11|3|0|18
beans|1/2 cup|115|8|21|0|8|0|200
lentils|1/2 cup|115|9|20|0|8|2|2
hummus|1/4 cup|140|5|12|9|4|0|240
cheese|1 oz|113|7|1|9|0|0|180
cottage cheese|1/2 cup|90|12|5|3|0|4|350
milk|1 cup|122|8|12|5|0|12|115
peanut butter|2 tbsp|190|7|7|16|2|3|140
almonds|1 oz|164|6|6|14|4|1|0
granola bar|1|140|3|23|5|2|8|95
protein bar|1|210|20|22|7|6|3|200
protein shake|1|160|30|5|3|1|1|250
smoothie|12 oz|230|5|48|2|5|34|50
salad|2 cups|50|2|9|1|3|4|40
broccoli|1 cup|55|4|11|1|5|2|64
carrots|1 cup|52|1|12|0|4|6|88
spinach|1 cup cooked|41|5|7|0|4|1|126
soup|1 cup|120|6|15|4|2|4|750
sandwich|1|360|20|36|15|3|5|900
wrap|1|400|22|42|16|3|4|950
burger|1|480|26|38|25|2|8|850
pizza|1 slice|285|12|36|10|2|4|640
taco|1|190|10|15|10|2|1|350
burrito|1|650|30|75|25|9|4|1400
quesadilla|1|500|22|40|28|3|2|1000
mac and cheese|1 cup|350|13|45|13|2|7|750
sushi roll|8 pieces|300|9|50|7|3|6|550
ramen|1 packet|380|8|52|15|2|2|1600
chips|1 oz|152|2|15|10|1|0|150
popcorn|3 cups|95|3|19|1|4|0|1
crackers|6|100|2|13|5|1|1|190
chocolate|1 oz|155|2|17|9|2|14|10
cookie|1|150|2|20|7|1|12|100
ice cream|1/2 cup|140|2|16|7|0|14|55
latte|12 oz|150|10|15|6|0|14|140
coffee|8 oz|2|0|0|0|0|0|5
juice|8 oz|112|2|26|0|0|21|2
soda|12 oz|150|0|39|0|0|39|45`.split('\n').map(l => { const [n, s, ...v] = l.split('|'); return { n, s, v: v.map(Number) }; });

/* ---------- low-effort meals: name | slots | minutes | effort 1-3 | ingredients | how ---------- */
export const EASY = `Eggs and toast|breakfast|7|1|eggs,bread,butter|Scramble the eggs in butter. Toast the bread. Done.
Yogurt bowl|breakfast,snack|2|1|yogurt,berries,granola|Bowl, yogurt, berries, granola.
Peanut butter banana toast|breakfast,snack|3|1|bread,peanut butter,banana|Toast, spread, slice.
Overnight oats|breakfast|3|1|oats,milk,yogurt,berries|Stir everything in a jar tonight. Eat it cold tomorrow.
Breakfast burrito|breakfast|10|2|tortillas,eggs,cheese,salsa|Scramble eggs with cheese, wrap, salsa.
Smoothie|breakfast,snack|4|1|banana,berries,milk,yogurt|Blend. Drink half before you leave the kitchen.
Snack plate|lunch,snack,dinner|3|1|crackers,cheese,grapes,hummus|Put it all on one plate. This counts as a meal.
Tuna melt|lunch|8|2|tuna,bread,cheese,mayo|Mix tuna and mayo, top with cheese, toast it.
Chicken wrap|lunch|6|1|tortillas,rotisserie chicken,lettuce,cheese|Pile it in, roll it up.
Hummus bowl|lunch|6|1|hummus,cucumber,tomatoes,rice|Microwave rice, top with everything.
Quesadilla|lunch,dinner|7|1|tortillas,cheese,beans|Fold, fry until crisp, cut in three.
Loaded ramen|lunch,dinner|8|1|ramen,eggs,spinach|Cook ramen, crack in an egg, stir in spinach.
Rotisserie chicken plate|dinner|5|1|rotisserie chicken,microwave rice,frozen broccoli|Two microwave bags and a chicken. Full dinner.
Pasta with sauce|dinner|14|1|pasta,pasta sauce,parmesan|Boil, drain, sauce.
Sheet pan sausage|dinner|30|2|sausage,potatoes,broccoli,olive oil|Chop, oil, 425°F for 25 minutes. Set a timer.
Egg fried rice|dinner,lunch|12|2|rice,eggs,frozen peas,soy sauce|Fry rice, push aside, scramble eggs, mix.
Tacos|dinner|18|2|ground beef,tortillas,cheese,salsa,lettuce|Brown the beef, fill, eat.
Salmon and potatoes|dinner|25|2|salmon,potatoes,lemon,olive oil|Potatoes 10 minutes at 425°F, add salmon, 12 more.
Black bean soup|dinner,lunch|10|1|beans,salsa,broth,cheese|Simmer beans, salsa and broth. Blend a bit if you like.
Stir fry|dinner|15|2|chicken,frozen stir fry vegetables,soy sauce,rice|Cook chicken, add the bag, add sauce, over rice.
Baked potato|dinner,lunch|9|1|potatoes,cheese,beans|Microwave the potato 6 minutes, load it.
Pesto gnocchi|dinner|8|1|gnocchi,pesto,tomatoes|Boil gnocchi 3 minutes, stir in the rest.
Apple and peanut butter|snack|2|1|apples,peanut butter|Slice, dip.
Popcorn and almonds|snack|3|1|popcorn,almonds|One bowl, both in.`.split('\n').map(l => { const [n, sl, m, e, ing, how] = l.split('|'); return { n, slots: sl.split(','), m: +m, e: +e, ing: ing.split(','), how }; });

/* ---------- additives worth pointing out. 3 = avoid when you can, 2 = go easy, 1 = fine for most people ----------
   Based on public positions from EFSA, IARC and the US FDA. Anything not listed counts as 1. */
export const ADDITIVES = {
  e171: ['Titanium dioxide', 3, 'EFSA said in 2021 it can no longer be considered safe as a food additive.'], e249: ['Potassium nitrite', 3, 'Curing agent. IARC links processed meat to bowel cancer.'], e250: ['Sodium nitrite', 3, 'Curing agent. IARC links processed meat to bowel cancer.'], e251: ['Sodium nitrate', 3, 'Curing agent. IARC links processed meat to bowel cancer.'], e252: ['Potassium nitrate', 3, 'Curing agent. IARC links processed meat to bowel cancer.'],
  e924: ['Potassium bromate', 3, 'IARC lists it as possibly causing cancer.'], e443: ['Brominated vegetable oil', 3, 'The FDA ended its use in food in 2024.'], e127: ['Red 3', 3, 'The FDA ordered it out of food, by January 2027.'], e320: ['BHA', 3, 'IARC lists it as possibly causing cancer.'],
  e951: ['Aspartame', 2, 'IARC lists it as possibly causing cancer; the usual daily limit still stands.'], e950: ['Acesulfame K', 2, 'Sweetener. WHO advises against sweeteners for weight control.'], e955: ['Sucralose', 2, 'Sweetener. WHO advises against sweeteners for weight control.'], e954: ['Saccharin', 2, 'Sweetener. WHO advises against sweeteners for weight control.'],
  e102: ['Yellow 5', 2, 'Dye. The EU asks for a label about activity and attention in children.'], e110: ['Yellow 6', 2, 'Dye. The EU asks for a label about activity and attention in children.'], e129: ['Red 40', 2, 'Dye. The EU asks for a label about activity and attention in children.'], e122: ['Carmoisine', 2, 'Dye. The EU asks for a label about activity and attention in children.'], e124: ['Ponceau 4R', 2, 'Dye. The EU asks for a label about activity and attention in children.'], e133: ['Blue 1', 2, 'Synthetic dye.'], e150d: ['Caramel color IV', 2, 'Can carry 4-MEI, which IARC lists as possibly causing cancer.'],
  e321: ['BHT', 2, 'Preservative that is still being studied.'], e338: ['Phosphoric acid', 2, 'EFSA says many people already get more phosphate than advised.'], e450: ['Diphosphates', 2, 'EFSA says many people already get more phosphate than advised.'], e451: ['Triphosphates', 2, 'EFSA says many people already get more phosphate than advised.'], e452: ['Polyphosphates', 2, 'EFSA says many people already get more phosphate than advised.'], e433: ['Polysorbate 80', 2, 'Emulsifier being studied for gut effects.'], e466: ['Cellulose gum', 2, 'Emulsifier being studied for gut effects.'], e407: ['Carrageenan', 2, 'EFSA asked for more data on it.'], e220: ['Sulfur dioxide', 2, 'Can trigger reactions in people sensitive to sulfites.'], e621: ['MSG', 2, 'EFSA set a daily limit. Some people feel off after a lot of it.']
};

/* ---------- songs old enough to belong to everyone, written out in full ---------- */
export const TUNES = {
  'Amazing Grace': { by: 'John Newton, traditional tune', key: 'G', abc: 'M:3/4\nL:1/4\nK:G\n"G"D|G2 B/G/|B2 A|"C"G2 E|"G"D2 D|G2 B/G/|B2 A|"D"d3-|d2 B|\n"G"d2 B/G/|B2 A|"C"G2 E|"G"D2 D|G2 B/G/|"D"B2 A|"G"G3-|G2|]' },
  'Joyful, Joyful (Ode to Joy)': { by: 'Beethoven', key: 'G', abc: 'M:4/4\nL:1/4\nK:G\n"G"BBcd|"D"dcBA|"G"GGAB|B>A "D"A2|"G"BBcd|"D"dcBA|"G"GGAB|"D"A>G "G"G2|\n"D"AA"G"BG|"D"A B/c/ "G"BG|"D"A B/c/ "G"BA|"Em"G"A7"A"D"D2|"G"BBcd|"D"dcBA|"G"GGAB|"D"A>G "G"G2|]' },
  'Silent Night': { by: 'Franz Gruber', key: 'C', abc: 'M:6/8\nL:1/8\nK:C\n"C"G>AG E3|G>AG E3|"G"d2d B3|"C"c2c G3|"F"A2A c>BA|"C"G>AG E3|"F"A2A c>BA|"C"G>AG E3|\n"G"d2d f>dB|"C"c3 e3|c>GE "G"G>FD|"C"C6|]' },
  'Joy to the World': { by: 'Lowell Mason, after Handel', key: 'D', abc: 'M:2/4\nL:1/8\nK:D\n"D"d2 c>B|A3 G|F2 "A"E2|"D"D3 A|"G"B3 B|"A"c3 c|"D"d3 d|dc BA|\nA>G Fd|dc BA|A>G FF|FF FF/G/|A3 G/F/|"A"EE EE/F/|G3 F/E/|"D"D d2 B|A>G FG|F2 "A"E2|"D"D4|]' }
};

/* ---------- how the app works with your brain, with sources ---------- */
export const BRAIN = [
  ['Time you can see', 'Trouble sensing how long things take is common with ADHD. So your plan is drawn to size, the block you’re in counts down, and you get a warning before time’s up.', 'https://add.org/adhd-time-blindness/', 'ADDA, on time blindness'],
  ['One next thing, not a wall of things', 'Knowing what to do is rarely the problem. Doing it at the right moment is. Home picks one thing and hides the rest until you ask.', 'https://www.guilford.com/excerpts/barkley18_ch9.pdf?t=1', 'Barkley, Taking Charge of Adult ADHD'],
  ['Time you can see', 'Many adults with ADHD describe time blindness. The focus timer is a shrinking shape, and meals and days are drawn as a line you can look at.', 'https://positivepsychology.com/adhd-in-adults/', 'PositivePsychology guide'],
  ['“When this, then that”', 'If-then plans helped children with ADHD follow through in several small studies. They haven’t been tested well in adults yet, but ADHD therapists use them. Add a “when” to any to-do.', 'https://apsard.org/?p=4314', 'APSARD'],
  ['Skills for time and planning', 'A 12-week program teaching time management, organization and planning beat supportive group therapy for adults with ADHD. The app borrows its ideas: break it down, reward the start.', 'https://pubmed.ncbi.nlm.nih.gov/20231319/', 'Solanto et al., 2010'],
  ['Rewards now, not later', 'Smaller-sooner tends to win over bigger-later with ADHD. So every check-off gives you a hit of comic-book noise right away.', 'https://www.challiance.org/psychiatry-ce/file%20library/courses/adhd%20current%20practice/presentations/mary-solanto-pdf.pdf', 'Solanto, clinical slides'],
  ['Your cycle can move your focus', 'In a study of 97 women, ADHD symptoms got worse right before and during a period. Log focus with your cycle and see if that’s true for you.', 'https://www.scientificamerican.com/article/adhd-symptoms-can-fluctuate-with-the-menstrual-cycle/', 'Scientific American'],
  ['Few, useful reminders', 'In a trial of 109 adults with ADHD, text reminders got people to log in sooner at some points but didn’t get more of it finished. So reminders here are bundled, name one small step, and stop when you’re done.', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9149073/', 'Reminder trial in adults with ADHD']
];
