/* One question each time you open the app. Right or wrong, you're in.
   A line is: question | right answer | wrong | wrong | something worth knowing. Add your own under any heading. */
import { get, put, settings, db, pull, esc } from './core.js';
import { $, ico, burst } from './ui.js';
export const KINDS = { fun: ['Fun fact', 'spark', '#ffe23d'], travel: ['Travel', 'travel', '#8fdcff'], general: ['General knowledge', 'brain', '#ffb3d6'], history: ['History', 'sand', '#c2f542'], cars: ['Cars', 'gear', '#ff8a3d'] };
/* a month can have its own subject: every question that month comes from it */
export const MONTHS = { '2026-12': 'cars' };
const pool = () => { const d = new Date(), k = MONTHS[d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')]; const L = k && ALL.filter(q => q.k === k); return L && L.length ? L : ALL.filter(q => !Object.values(MONTHS).includes(q.k)); };
const BANK = {
fun: `
How many hearts does an octopus have? | Three | One | Eight | Two pump blood to the gills. The third sends it everywhere else.
What do you call a group of flamingos? | A flamboyance | A parade | A sunset | A group of crows is a murder, so flamingos got lucky.
Which of these is a true berry to a botanist? | A banana | A strawberry | A raspberry | Strawberries and raspberries don’t count. Grapes and tomatoes do.
What shape is wombat poop? | Cubes | Spirals | Rings | The flat sides may help keep it from rolling off the rocks where they leave it.
Which food can keep for years without spoiling? | Honey | Butter | Maple syrup | There’s so little water in sealed honey that bacteria can’t grow in it.
On which planet is a day longer than a year? | Venus | Mars | Neptune | Venus takes about 243 Earth days to spin once, and only 225 to go around the Sun.
What color is a polar bear’s skin? | Black | White | Pink | The fur isn’t really white either. Each hair is see-through.
Which mammal can truly fly? | The bat | The flying squirrel | The sugar glider | The other two only glide.
Which bird can fly backward and hover in place? | The hummingbird | The swallow | The owl | Its wings trace a figure eight, so it gets lift both ways.
What do sea otters wrap up in so they don’t drift away asleep? | Kelp | Sand | Fishing line | Sometimes they hold paws too.
How long does sunlight take to reach Earth? | About 8 minutes | About 8 seconds | About 8 hours | So you always see the Sun as it was 8 minutes ago.
Which planet is light enough to float in water? | Saturn | Mars | Earth | You’d just need a very, very big bathtub.
Which animal’s fingerprints look a lot like ours? | The koala’s | The raccoon’s | The sloth’s | Even under a microscope, they’re hard to tell from a person’s.
Where do flamingos get their pink color? | From their food | From the sun | From salt water | The algae and shrimp they eat are full of the same kind of color found in carrots.
What’s the hardest thing in your body? | Tooth enamel | Your thigh bone | Your fingernails | It’s harder than bone, but it can’t grow back.
What’s the largest organ of the human body? | The skin | The liver | The lungs | On the inside, the liver wins.
What’s the dot over a lowercase “i” called? | A tittle | A jot | A serif | It’s where “to a T” may come from: it used to be “to a tittle”.
How many compartments does a cow’s stomach have? | Four | Two | Seven | It’s how they can live on grass.
Which letter isn’t in the name of any U.S. state? | Q | Z | X | Arizona has the Z. Texas and New Mexico have the X.
How hot is a lightning bolt next to the surface of the Sun? | About five times hotter | About the same | About half as hot | It can heat the air to around 50,000 degrees Fahrenheit.
What do butterflies taste with? | Their feet | Their wings | Their eyes | They land on a leaf and know right away if it’s good for their eggs.
How many legs does a lobster have, counting its claws? | Ten | Eight | Six | Crabs and shrimp have ten too.
What’s a baby puffin called? | A puffling | A puffet | A muffin | In Iceland, people help lost pufflings find their way to the sea.
Where does a cashew grow? | Hanging under a fruit | Underground | Inside a long pod | The fruit is called a cashew apple, and people drink its juice.
Before orange took over, what color were many carrots? | Purple | Blue | Pink | Yellow ones were common too. Orange carrots got popular in the Netherlands.
What kind of plant does vanilla come from? | An orchid | A palm | A lily | Most vanilla flowers on farms are still pollinated by hand.
How many neck bones does a giraffe have? | Seven, same as you | Fourteen | About fifty | Each one can be about 10 inches long.
Where is the smallest bone in your body? | In your ear | In your little toe | In your nose | It’s called the stirrup, and it’s smaller than a grain of rice.
Where do polar bears live in the wild? | The Arctic only | Antarctica only | Both poles | That’s why a polar bear never meets a penguin.
About how many hours a day does a koala sleep? | About 20 | About 12 | About 8 | Eucalyptus leaves give them very little energy.
What’s the largest animal alive today? | The blue whale | The whale shark | The African elephant | It’s bigger than any dinosaur we know of.
What do you call an animal that’s busiest at dawn and dusk? | Crepuscular | Nocturnal | Diurnal | Cats, deer and rabbits all keep those hours.
What is Jupiter’s Great Red Spot? | A giant storm | A crater | A volcano | It’s wider than Earth.
What happens to astronauts’ height in space? | They get a little taller | They get a little shorter | It doesn’t change | Without gravity pressing down, the spine stretches out.
What’s the word for the smell after rain? | Petrichor | Zephyr | Nimbus | Part of it comes from bacteria in the soil.
A peanut isn’t a nut. What is it? | A legume | A grain | A tuber | It’s related to beans and peas, and it grows underground.
What is coral? | An animal | A plant | A rock | Each reef is made by tiny creatures related to jellyfish.
Which taste can’t cats pick up? | Sweet | Salty | Bitter | The taste sensor for sugar doesn’t work in them.
What color is octopus blood? | Blue | Green | Clear | It carries oxygen with copper. Ours uses iron.
What was Bubble Wrap first meant to be? | Wallpaper | A pool cover | A mattress | It was invented in 1957 as a textured wall covering. Nobody wanted it.
What did Play-Doh start out as? | Wallpaper cleaner | Window putty | Cake frosting | People rolled it over walls to lift off soot, until a teacher tried it with kids.
What was the inventor of the Slinky working on when he knocked over a spring? | Ship instruments | A new mattress | A car engine | He was a naval engineer. The spring fell and seemed to walk away.
Where does the Venus flytrap grow wild? | The Carolinas | The Amazon | Borneo | Its whole natural range is a small patch of North and South Carolina.
What is a rattlesnake’s rattle made of? | The same stuff as your nails | Tiny bones | Old teeth | It’s keratin, and it adds a piece each time the snake sheds.
How do honeybees tell each other where the flowers are? | They dance | They hum a tune | They leave a trail | The angle of the waggle dance points the way.
In which animal does the father carry the babies? | The seahorse | The dolphin | The sea turtle | Some can give birth to more than a thousand at once.
What’s the only king in a deck of cards without a mustache? | The king of hearts | The king of spades | The king of clubs | He also looks like he’s putting a sword behind his head.
What’s a group of owls called? | A parliament | A senate | A choir | It fits. They do look like they’re about to vote on something.
Which bird lays the biggest egg? | The ostrich | The emu | The albatross | One weighs about as much as two dozen chicken eggs.
What’s the fastest land animal over a short sprint? | The cheetah | The lion | The pronghorn | Over a long distance, the pronghorn would leave it behind.
What do you call a baby hedgehog? | A hoglet | A pricklet | A burr | They’re born with their spines tucked under the skin.
Which planet spins on its side? | Uranus | Mercury | Saturn | Something huge may have hit it long ago.`,
travel: `
Which country is Machu Picchu in? | Peru | Bolivia | Ecuador | It sits almost 8,000 feet up in the Andes.
Which city sits on two continents? | Istanbul | Cairo | Athens | You can cross from Europe to Asia on a ferry for the price of a bus ride.
What’s the capital of Australia? | Canberra | Sydney | Melbourne | Sydney and Melbourne both wanted it, so a new city was built between them.
What’s the capital of Canada? | Ottawa | Toronto | Vancouver | In a cold winter you can skate for miles on its frozen canal.
What’s the smallest country in the world? | Vatican City | Monaco | San Marino | It’s smaller than New York’s Central Park.
Which Hawaiian island is called the Garden Isle? | Kauaʻi | Maui | Molokaʻi | Parts of it are some of the wettest places on Earth.
Which country is Angkor Wat in? | Cambodia | Thailand | Vietnam | It’s on the country’s flag.
Where would you go to see the rose-red city of Petra? | Jordan | Egypt | Turkey | You walk in through a narrow canyon about three quarters of a mile long.
What’s the money called in Japan? | Yen | Won | Yuan | Won is Korean and yuan is Chinese.
What’s the water bus in Venice called? | A vaporetto | A gondola | A piazzetta | The name means “little steamer”.
What was the first national park in the United States? | Yellowstone | Yosemite | The Grand Canyon | It opened in 1872.
What are the northern lights also called? | Aurora borealis | Aurora australis | Solar eclipse | The southern ones are the aurora australis.
Which country has the famous Blue Lagoon hot spring spa? | Iceland | Norway | New Zealand | The water comes from the power plant next door.
Which city has the Sagrada Família church? | Barcelona | Madrid | Lisbon | They started building it in 1882.
In which sea can you float without trying? | The Dead Sea | The Red Sea | The Black Sea | It’s nearly ten times saltier than the ocean.
Counting its overseas territories, which country has the most time zones? | France | Russia | The United States | It has 12, thanks to islands all over the world.
In which month does Munich’s Oktoberfest begin? | September | October | November | They moved it earlier for the better weather.
Which country is completely surrounded by South Africa? | Lesotho | Botswana | Namibia | All of it is more than 4,500 feet above sea level.
Which city sits under Table Mountain? | Cape Town | Nairobi | Johannesburg | When clouds pour over the flat top, locals call it the tablecloth.
Which city does the Christ the Redeemer statue look over? | Rio de Janeiro | Buenos Aires | São Paulo | It gets struck by lightning a few times a year.
Where is the Little Mermaid statue? | Copenhagen | Stockholm | Amsterdam | She’s only about four feet tall.
Which of these countries drives on the left? | Japan | South Korea | China | So do the U.K., Australia, India and Thailand.
What’s the largest hot desert in the world? | The Sahara | The Gobi | The Mojave | It’s about the size of the United States.
Which city has the airport code MCO? | Orlando | Kansas City | Memphis | It used to be McCoy Air Force Base.
Which city has the airport code ORD? | Chicago | Portland | Orlando | O’Hare was called Orchard Field first.
Which U.S. state has the longest coastline? | Alaska | Florida | California | It has more coast than all the other states put together.
What’s the oldest city in the United States that Europeans founded and never left? | St. Augustine, Florida | Jamestown, Virginia | Boston, Massachusetts | The Spanish started it in 1565, 55 years before Plymouth.
Which Australian state is closest to the Great Barrier Reef? | Queensland | Victoria | Tasmania | The reef is more than 1,400 miles long.
Which country is Marrakesh in? | Morocco | Tunisia | Egypt | It’s called the Red City for its clay walls.
What’s the capital of Scotland? | Edinburgh | Glasgow | Aberdeen | Its castle sits on an old volcano.
Which river runs through Paris? | The Seine | The Rhône | The Loire | There are more than 30 bridges over it in the city.
Which river runs through Vienna, Budapest and Belgrade? | The Danube | The Rhine | The Elbe | It passes through ten countries, more than any other river.
Which country has the most islands? | Sweden | Indonesia | The Philippines | It has more than 260,000. Almost all of them are empty.
Which Canadian province is Banff in? | Alberta | Ontario | Quebec | Lake Louise is so blue because of powdered rock from the glacier.
What happens to the coins people toss into the Trevi Fountain? | They go to charity | They get melted down | They stay there forever | They’re collected often, and they help feed people in Rome.
Which country calls itself Suomi? | Finland | Estonia | Hungary | It has millions of saunas, for fewer than six million people.
What’s the main language in Brazil? | Portuguese | Spanish | Brazilian | More people speak it there than in Portugal.
What are Japan’s bullet trains called? | Shinkansen | Ryokan | Izakaya | A ryokan is an inn, and an izakaya is a cozy pub.
In Morocco, what’s a riad? | A house around a courtyard | A desert tent | A spice market | Lots of them are small hotels now.
Which city has the Burj Khalifa? | Dubai | Doha | Riyadh | It has more than 160 floors.
Victoria Falls sits between Zambia and which country? | Zimbabwe | Kenya | Mozambique | A local name for it means “the smoke that thunders”.
Which Great Lake is entirely inside the United States? | Lake Michigan | Lake Superior | Lake Erie | The other four are shared with Canada.
Which country is Mount Kilimanjaro in? | Tanzania | Kenya | Ethiopia | You can see it from Kenya, but the whole mountain is in Tanzania.
Measured from the ocean floor to the top, what’s the tallest mountain? | Mauna Kea | Mount Everest | Denali | It’s in Hawaii, and more than half of it is under water.
What does the name Cinque Terre mean? | Five lands | Five towers | Five seas | It’s five little villages on the Italian coast.
What does the name Reykjavik mean? | Smoky bay | Ice harbor | North town | The “smoke” was steam from the hot springs.
Which country has the most ancient pyramids? | Sudan | Egypt | Mexico | It has more than 200, built by the kings and queens of Kush.
What two animals live side by side in the wild only in South Florida? | Alligators and crocodiles | Panthers and jaguars | Flamingos and penguins | Look at the snout. Alligators have a wide one, crocodiles a pointed one.
How many main islands does Hawaii have? | Eight | Five | Twelve | People live on seven of them.
Which country is Bali part of? | Indonesia | Malaysia | Thailand | Once a year, for the Day of Silence, even the airport shuts.
Which city is Key West closest to? | Havana | Miami | Tampa | Havana is about 106 miles away. Miami is about 130, even in a straight line.
Which country has the world’s largest salt flat? | Bolivia | Chile | Australia | After rain it turns into a giant mirror.
In Hawaiian, what does “mahalo” mean? | Thank you | Good morning | Welcome home | Add “nui loa” for thank you very much.
Which country is Lake Como in? | Italy | Switzerland | France | It’s shaped like an upside-down Y.
What’s the capital of New Zealand? | Wellington | Auckland | Queenstown | It’s one of the windiest cities in the world.
Which U.S. state is Acadia National Park in? | Maine | Vermont | Oregon | For part of the year it’s one of the first places in the country to see the sunrise.`,
general: `
How many keys does a standard piano have? | 88 | 76 | 96 | 52 are white and 36 are black.
What does RSVP ask you to do? | Please reply | Bring a guest | Dress up | It’s French: répondez s’il vous plaît.
Which gas do plants take in to make food? | Carbon dioxide | Oxygen | Nitrogen | They give oxygen back.
What’s the chemical symbol for gold? | Au | Ag | Gd | It comes from “aurum”, the Latin word for gold.
How many sides does a dodecagon have? | Twelve | Ten | Twenty | “Dodeca” is Greek for twelve.
Which vitamin does your skin make from sunlight? | Vitamin D | Vitamin C | Vitamin B12 | It helps your body use calcium.
In which sport does “love” mean zero? | Tennis | Golf | Cricket | It may come from “l’œuf”, French for egg, because a zero looks like one.
In golf, what’s three under par on a hole called? | An albatross | An eagle | A birdie | A birdie is one under and an eagle is two.
Who painted “The Starry Night”? | Vincent van Gogh | Claude Monet | Paul Cézanne | It’s based on the view from his window at the hospital where he was staying.
Who wrote “Pride and Prejudice”? | Jane Austen | Charlotte Brontë | Mary Shelley | Her name wasn’t on it. The cover said “by the author of Sense and Sensibility”.
How many strings does a violin have? | Four | Five | Six | They’re tuned G, D, A and E.
What’s the largest ocean? | The Pacific | The Atlantic | The Indian | It’s bigger than all the land on Earth put together.
What’s the main ingredient in hummus? | Chickpeas | Lentils | White beans | “Hummus” is simply the Arabic word for chickpeas.
What kind of taste is umami? | Savory | Sour | Bitter | It’s what makes mushrooms, parmesan and soy sauce so good.
How many minutes are in a day? | 1,440 | 1,240 | 1,640 | Ten of them is less than one percent of your day.
At sea level, at what temperature does water boil? | 212°F | 200°F | 250°F | It’s lower up a mountain, which is why pasta takes longer there.
What does a barometer measure? | Air pressure | Humidity | Wind speed | When it drops fast, a storm is often on the way.
What does GIF stand for? | Graphics Interchange Format | General Image File | Graphic In Frames | Its creator said it like “jif”.
In type, what’s a serif? | The little foot on a letter | The space between lines | The slant of a letter | “Sans serif” just means “without” them.
What are the primary colors of light? | Red, green and blue | Red, yellow and blue | Pink, yellow and cyan | Every color on your screen is made of those three.
In CMYK printing, which color is the K? | Black | Pink | Blue | It stands for “key”, the plate that holds the detail.
How many players does a soccer team have on the field? | Eleven | Ten | Nine | That includes the goalkeeper.
What’s the largest planet in our solar system? | Jupiter | Saturn | Neptune | All the other planets could fit inside it.
What’s the closest star to Earth? | The Sun | The North Star | Sirius | The next one is more than four light-years away.
What’s the pH of pure water? | 7 | 1 | 14 | Below 7 is acid, like lemon juice. Above 7 is basic, like soap.
Which element has the symbol Fe? | Iron | Fluorine | Lead | It’s from “ferrum”, Latin for iron.
What’s the longest bone in your body? | The thigh bone | The shin bone | The upper arm bone | It’s about a quarter of your height.
What’s the capital of New York State? | Albany | New York City | Buffalo | It’s been the capital since 1797.
How many U.S. senators are there? | 100 | 50 | 435 | Two for every state. The 435 is the House.
What does a seismologist study? | Earthquakes | Weather | Volcanoes | Hundreds of small quakes happen every day.
What do you call a word that reads the same backward? | A palindrome | An anagram | A homonym | Like level, kayak and racecar.
Which of these is an oxymoron? | Deafening silence | Busy as a bee | Light as a feather | Two words that fight each other, like “jumbo shrimp”.
In music, what does “piano” tell you to do? | Play softly | Play slowly | Play faster | The instrument’s full name was “pianoforte”: soft and loud.
What does “a cappella” mean? | Singing with no instruments | Singing in a round | Singing in Latin | It’s Italian for “in the style of the chapel”.
How many teeth does a full adult set have? | 32 | 28 | 36 | That’s counting wisdom teeth.
In Roman numerals, what is L? | 50 | 100 | 500 | C is 100 and D is 500.
At what temperature are Fahrenheit and Celsius the same? | 40 below zero | Zero | 100 above zero | It’s the only place the two scales meet.
In a movie, what’s a MacGuffin? | The thing everyone is after | The surprise ending | The funny sidekick | Alfred Hitchcock made the word famous.
On a film set, what does the gaffer run? | The lights | The cameras | The costumes | Their second in command is called the best boy, no matter who’s doing the job.
Which Shakespeare play has “To be, or not to be”? | Hamlet | Macbeth | King Lear | It’s his longest play.
How many books are in the New Testament? | 27 | 24 | 39 | Most Protestant Bibles have 39 in the Old Testament, for 66 in all.
Which Gospel has the verse “Jesus wept”? | John | Mark | Luke | It’s John 11:35, known as the shortest verse in many English Bibles.
Which of these is a noble gas? | Neon | Oxygen | Hydrogen | They’re called noble because they rarely mix with others.
What does “carpe diem” mean? | Seize the day | Time flies | Know yourself | “Tempus fugit” is the one about time flying.
What does a bibliophile love? | Books | Wine | Maps | “Biblio” is from the Greek for book, like “Bible”.
What does a philatelist collect? | Stamps | Coins | Butterflies | A coin collector is a numismatist.
What do the letters in SOS stand for? | Nothing at all | Save our ship | Save our souls | It was picked because it’s so easy to tap: three dots, three dashes, three dots.
Which language has the most native speakers? | Mandarin Chinese | English | Spanish | English has the most speakers once you count people who learned it later.
What’s the only even prime number? | 2 | 4 | 6 | Every other even number can be divided by it.
What’s the main ingredient in guacamole? | Avocado | Tomatillo | Green pepper | The name comes from Nahuatl words for “avocado sauce”.
Which instrument has 47 strings and seven pedals? | The concert harp | The grand piano | The cello | The pedals change the pitch of the strings.
What’s a group of three related books or movies called? | A trilogy | A triptych | A trio | A triptych is a picture in three panels.
Which blood type can be given to almost anyone? | O negative | AB positive | A positive | AB positive is the opposite. It can receive from almost anyone.
What does a semicolon join? | Two complete thoughts | A list and its title | A name and a job | If each side could be its own sentence, it fits.`,
cars: `
What does horsepower measure? | How much work an engine can do over time | How hard it twists from a stop | How fast it revs | Torque is the shove you feel. Horsepower is how long it keeps pulling. Say: “It makes great power up top.”
What does torque feel like from the driver’s seat? | The shove in your back when you step on it | The top speed | How smooth it idles | Big trucks and diesels have lots of torque low down. Say: “It’s got tons of low-end torque.”
What does a turbocharger use to force more air into the engine? | Exhaust gas spinning a turbine | A belt from the engine | An electric fan only | “Turbo lag” is the short wait while it spools up. Say: “Once the turbo spools, it pulls hard.”
How is a supercharger different from a turbo? | It’s driven by a belt from the engine | It runs on exhaust gas | It only works in cold weather | No lag, and that famous whine. Say: “I love the supercharger whine.”
What does “naturally aspirated” mean? | No turbo or supercharger | It runs on electricity | It has two engines | Car people love NA engines for instant response and high revs. Say: “It’s NA, so it loves to rev.”
What’s a V8? | Eight cylinders in two rows shaped like a V | Eight gears | An engine that makes 800 horsepower | Think Mustang GT, Corvette, Camaro SS. Say: “Nothing sounds like a V8.”
What’s a “boxer” or flat engine? | Cylinders lying flat, punching outward | An engine built for racing only | A V8 turned upside down | Subaru and Porsche use them. It sits low, which helps handling. Say: “The boxer has that Subaru rumble.”
What does an engine’s displacement, like 5.0 liters, tell you? | How much air all its cylinders hold | How much fuel the tank holds | How much oil it needs | Bigger usually means more power. The Mustang GT is famous as the “Five-Oh”.
What does “redline” mean? | The highest safe engine speed | The car’s top speed | The fuel warning light | It’s the red zone on the tachometer. Say: “It revs all the way to 8,000 rpm.”
What does rpm stand for? | Revolutions per minute | Rate of power made | Rotations per mile | It’s how fast the engine spins, shown on the tachometer.
What does a spark plug do? | Lights the fuel and air in each cylinder | Charges the battery | Cools the engine | A worn one makes the engine stumble, called a misfire. Diesels don’t use them.
What does the radiator do? | Cools the engine | Heats the cabin | Filters the oil | Coolant runs through the engine and gets cooled by air passing through the radiator up front.
What does the alternator do? | Charges the battery while the engine runs | Starts the engine | Changes gears | If your lights dim and the battery keeps dying, the alternator is a usual suspect.
What does the timing belt or chain do? | Keeps the engine’s valves moving in step with the pistons | Turns the wheels | Drives the radio | A belt has to be replaced every so often. If it snaps, some engines are ruined.
Why does engine oil matter? | It keeps metal parts from grinding together | It makes the car faster | It cools the cabin | Old, dirty oil wears an engine out. That’s why oil changes matter.
What does the transmission do? | Changes gears so the engine stays in its happy range | Steers the car | Stops the car | Car people say “trans” or “gearbox”.
What does the clutch do in a manual car? | Disconnects the engine from the wheels so you can shift | Works the brakes | Turns on the turbo | The third pedal. Say: “It’s a three-pedal car”, or “row your own gears”.
What does “Save the Manuals” mean to car people? | They love stick shifts and want them to keep being made | They collect owner’s books | They want old cars banned | Fewer new cars come with a manual every year, so fans cheer each one that does.
What’s a dual-clutch transmission, or DCT? | An automatic that shifts super fast using two clutches | A manual with two pedals | A gearbox for trucks only | Porsche calls theirs PDK. Shifts take a blink.
What’s a CVT? | An automatic with no fixed gears | A racing manual | A type of turbo | Smooth and good on gas, but enthusiasts find them dull. Lots of everyday cars use them.
What does rear-wheel drive mean? | The engine powers only the back wheels | The engine sits in the back | You can only drive in reverse | Most sports cars are RWD, which makes drifting possible.
What does all-wheel drive help with most? | Grip in rain, snow and launches | Top speed | Fuel economy | Subaru and Audi’s quattro are famous for it.
What’s the difference between AWD and 4WD? | 4WD is built for off-road, often with low gears | They’re exactly the same | 4WD is only for race cars | Jeeps and trucks have 4WD. Most crossovers have AWD.
What does a limited-slip differential do? | Sends power to the wheel with more grip | Limits your top speed | Stops the car from skidding on its own | Say “LSD”. Without one, a spinning wheel steals all the power.
What’s understeer? | The front slides and the car won’t turn as much as you want | The back slides out | The car turns too sharply | Also called “push”. Most everyday cars are set up to understeer because it’s safer.
What’s oversteer? | The back of the car slides out | The front won’t turn | The steering wheel is too heavy | Control it on purpose and it’s a drift.
What is drifting? | Sliding a car sideways through corners on purpose | Coasting with the engine off | Driving very slowly in traffic | It started on Japan’s mountain roads. Formula Drift is the big U.S. series.
What do shocks, or dampers, do? | Stop the car from bouncing after a bump | Hold up the car’s weight | Steer the wheels | Springs hold the car up. Shocks calm the bounce.
What are coilovers? | Adjustable shocks and springs in one unit | A kind of seat cover | Extra-wide tires | People add them to lower a car and fine-tune handling. Say: “It’s on coilovers.”
What does “stance” mean in car culture? | A car set very low with wheels tucked under the fenders | A car’s horsepower | A driving style | Some love the look, some say it ruins handling. Ask which side someone’s on.
What does a sway bar do? | Keeps the car from leaning in corners | Holds the doors on | Adds horsepower | Also called an anti-roll bar. Thicker ones mean flatter cornering.
What does ABS stop from happening? | Wheels locking up when you brake hard | The engine stalling | Tires going flat | You can feel it pulse in the pedal during a hard stop.
Why do performance cars have huge brakes, often with bright calipers? | To stop hard over and over without fading | Only for looks | To make the car heavier | Calipers squeeze the pads onto the rotors. Brembo is the famous name.
What do carbon-ceramic brakes do better? | Handle extreme heat without fading | Squeak less in traffic | Cost less | They’re on supercars and can cost thousands to replace.
What does 0 to 60 measure? | How fast a car speeds up from a stop | Its top speed | Its fuel economy | Under 4 seconds is properly quick. Some electric cars do it in about 2.
What’s a quarter-mile time? | How quickly a car covers a quarter mile from a stop | A lap time on a track | How far it goes on a quarter tank | It’s the drag racing number. Say: “It runs a low twelve.”
What’s a dyno? | A machine that measures a car’s power at the wheels | A type of racing tire | A car show judge | “Dyno sheet” is the printout people show off after mods.
What does “mods” mean? | Changes made to a car after it leaves the factory | Car models | Speed fines | Common first mods: wheels, tires, intake, exhaust, a tune. Ask: “Is it modded?”
What does OEM mean? | Parts made by or for the car’s original maker | Parts for off-road use | Old engine models | Aftermarket means made by someone else. “OEM+” means subtle, factory-looking mods.
What is an ECU tune? | Reprogramming the car’s computer for more power | A radio station | A wheel alignment | Turbo cars gain the most. “Stage 1” is usually just a tune.
What’s a “sleeper”? | A plain-looking car that’s secretly very fast | A car with a bed in it | A car that won’t start | Think a family wagon with a monster engine. Car people love them.
What does JDM stand for? | Japanese Domestic Market | Joint Driving Machine | Just Drive More | Cars and parts made for Japan. Fans use it for Japanese car culture in general.
What engine is the Toyota Supra’s legendary 2JZ? | A tough turbo inline-six | A small V8 | An electric motor | Famous for handling huge power upgrades. It’s a big part of the Fast and Furious era.
What nickname does the Nissan GT-R have? | Godzilla | The Beast | Thunder | It earned it by beating faster-looking cars at racetracks.
What car is famous for always being the answer to “what should I buy?” | Mazda Miata | Ford F-150 | Toyota Prius | A small, light, two-seat convertible. The running joke is “Miata is always the answer.”
What’s a “hot hatch”? | A small hatchback with a sporty engine | A car with a sunroof | A pickup with a cover | The VW Golf GTI started it. The Civic Type R is a famous one today.
What’s a muscle car? | An American car with a big engine and rear-wheel drive | A small sports car | An off-road truck | Classic ones are from the 1960s and 70s. Mustang, Camaro and Challenger carry the idea on.
What’s a pony car? | A smaller, sporty American coupe like the first Mustang | A kids’ car | A horse trailer | The Mustang started the class in 1964. The Camaro answered back.
What’s a “restomod”? | A classic car with modern parts underneath | A brand new car | A car taken apart for parts | Old looks, new engine, brakes and air conditioning. Say: “It’s a restomod, so it drives like a new car.”
What does “numbers matching” mean for a classic car? | It still has its original engine and transmission | Its license plate matches its VIN | It was raced | It can make a classic worth a lot more.
What’s a VIN? | A car’s unique 17-character ID number | The engine’s size | A tire size | It’s on the dashboard by the windshield and on the door frame.
In a tire size like 225/45R17, what does 17 mean? | It fits a 17-inch wheel | It lasts 17,000 miles | It holds 17 psi | 225 is the width in millimeters. 45 is how tall the sidewall is, as a percent of that width.
Why do summer tires grip better than all-seasons? | Softer rubber that sticks in warm weather | They’re always wider | They have more air | They get hard and slippery in the cold, so don’t run them in winter.
What does “track day” mean? | A day you drive your own car on a racetrack | A day at a car dealer | A car show | Drivers get time on track in groups. It’s legal, timed speed without the street risk.
What is autocross? | A timed run through a cone course in a parking lot | A long road race | A kind of drag race | It’s cheap, safe and a great way to start. The SCCA runs lots of them.
What’s a “cold air intake”? | A part that feeds the engine cooler air | A cabin air conditioner | A radiator cover | A classic first mod. Mostly it makes the engine sound louder when you step on it.
What does a downpipe or straight pipe change most? | The exhaust sound, and sometimes power | The steering feel | The brakes | Straight-piped cars are very loud and often not street legal.
What does “Cars and Coffee” mean? | A casual weekend morning car meetup | A drive-through café | A car wash | A friendly way to meet car people. Ask about their build. People love telling the story.
What’s a “build”? | All the work someone has done to their car | A new car being made | A garage | Great opener: “What’s done to it?” or “What’s your build?”
What does “daily driver” mean? | The car someone uses every day | A rental car | A delivery van | As opposed to a weekend car or a track car. Say: “Is this your daily?”
What’s the “frunk” on a car? | A trunk in the front | A fold-out step | A roof box | Electric cars and mid-engine cars have one, where the engine would usually be.
What does regenerative braking do in an electric car? | Turns slowing down into charge for the battery | Cools the tires | Makes the brakes louder | Many EVs can be driven with one pedal because of it.
What does kWh measure on an EV? | How much energy the battery holds | The car’s top speed | The motor’s weight | Like the size of a gas tank. Bigger usually means more range.
Where is a mid-engine car’s engine? | Behind the seats, ahead of the rear wheels | Under the front hood | In the trunk over the back bumper | Better balance. Ferraris, Lamborghinis and the newest Corvette are mid-engine.
What’s Porsche’s most famous model, made since the 1960s? | The 911 | The Cayenne | The Boxster | Its engine hangs behind the rear wheels. Fans debate “air-cooled” older ones versus newer “water-cooled”.
What animal is on the Ferrari badge? | A prancing horse | A raging bull | A leaping cat | The raging bull is Lamborghini. The leaping cat is Jaguar.
What does the BMW “M” stand for? | Motorsport | Munich | Maximum | M cars, like the M3, are the fast versions. AMG is the Mercedes version. RS is Audi’s.
What does “Type R” mean on a Honda? | Its most hardcore performance model | A rugged off-roader | A hybrid | VTEC is Honda’s famous engine tech. The joke is “VTEC just kicked in, yo.”
What does the check engine light usually mean? | The car’s computer stored a fault code | You need gas | Your oil is low | A cheap OBD-II scanner reads the code. Flashing means stop driving soon.
What does an OBD-II port do? | Lets you plug in and read the car’s computer | Charges your phone | Fills the tires | Every car sold in the U.S. since 1996 has one, under the dashboard.
What does “wheelbase” mean? | The distance between the front and rear axles | How wide the tires are | How big the wheels are | Longer feels steadier. Shorter feels more nimble.
What’s a “coupe”? | A car with two doors and a fixed roof | A four-door family car | A pickup truck | A sedan has four doors. A convertible’s roof folds. A “targa” has a roof panel that comes off.
What’s the difference between a crossover and an SUV? | Crossovers are built like cars, classic SUVs like trucks | There’s no difference | SUVs are always smaller | A Toyota RAV4 is a crossover. A Chevy Tahoe is a traditional SUV.
What does “wagon” mean, and why do enthusiasts love them? | A long-roof car, and fast ones are rare | A pickup with a camper | A limo | Enthusiasts joke that “brown diesel manual wagon” is the dream car.
What’s weight distribution, like 50/50? | How a car’s weight splits front to back | Its fuel to oil ratio | Its brake balance | Mazda and BMW brag about near 50/50, which helps handling feel balanced.
What does “lift-off oversteer” mean? | The back slides when you suddenly let off the gas mid-corner | Wheels lifting on a jump | A car flipping | Classic old 911s were known for it. Say: “It can bite if you lift.”
What’s the Nürburgring? | A famous, very long racetrack in Germany | A car brand | A racing tire | Carmakers brag about “’Ring times”. Car people call it the Green Hell.
What’s Le Mans famous for? | A 24-hour endurance race in France | The fastest drag strip | A car museum | Teams of drivers take turns through the day and night.
What’s Formula 1? | The top level of open-wheel racing worldwide | A U.S. stock car series | A drag racing class | NASCAR is the big American stock car series. IndyCar runs the Indy 500.
`,
history: `
In what year did the Titanic sink? | 1912 | 1898 | 1931 | It was on its very first trip.
Who was the first woman to fly solo across the Atlantic? | Amelia Earhart | Bessie Coleman | Harriet Quimby | She landed in a farmer’s field in Northern Ireland in 1932.
Marie Curie won two Nobel Prizes. One was in physics. What was the other? | Chemistry | Medicine | Peace | She’s still the only person to win in two different sciences.
Who brought movable-type printing to Europe? | Johannes Gutenberg | Leonardo da Vinci | Isaac Newton | His most famous book was the Bible.
In what year did the Berlin Wall fall? | 1989 | 1979 | 1999 | It had stood for 28 years.
Where did the Great Fire of London start? | In a bakery | In a stable | In a theater | It was on Pudding Lane, in 1666.
What did the Rosetta Stone help people read? | Egyptian hieroglyphs | Viking runes | Maya writing | It has the same message in three scripts, and one was Greek.
Which was closest to Cleopatra’s lifetime? | The Moon landing | The building of the Great Pyramid | The first pharaoh | The pyramid was already about 2,500 years old when she was born.
Teaching at Oxford University began before which of these did? | The Aztec Empire | The Roman Empire | The Greek Olympics | There was teaching there by 1096.
Who was the first president to live in the White House? | John Adams | George Washington | Thomas Jefferson | It wasn’t finished when he moved in, in 1800.
Who was the first person in space? | Yuri Gagarin | Neil Armstrong | John Glenn | His 1961 flight lasted 108 minutes.
Who refused to give up her seat on a Montgomery bus in 1955? | Rosa Parks | Harriet Tubman | Ruby Bridges | The boycott that followed lasted 381 days.
What was the Wright brothers’ day job? | Running a bicycle shop | Teaching school | Building boats | Their first powered flight lasted 12 seconds.
About how long was the shortest war in history? | Under an hour | Three days | Two weeks | Britain and Zanzibar fought it in 1896.
Which of the Seven Wonders of the Ancient World is still standing? | The Great Pyramid | The Colossus of Rhodes | The Hanging Gardens | It’s the oldest of the seven, too.
Which country gave the United States the Statue of Liberty? | France | England | Italy | She arrived in 350 pieces.
What color was the Statue of Liberty at first? | Copper brown | Pale green | Bright gold | She’s covered in thin copper, and the weather turned it green.
In what year was the 19th Amendment, on women’s right to vote, made law? | 1920 | 1890 | 1945 | The last state it needed was Tennessee. It passed there by one vote, after a young lawmaker got a letter from his mom.
Who built Machu Picchu? | The Inca | The Aztecs | The Maya | The stones fit so tightly they didn’t need mortar.
What ship brought the Pilgrims to Plymouth? | The Mayflower | The Santa María | The Endeavour | About 100 passengers were on board for 66 days.
Who painted the ceiling of the Sistine Chapel? | Michelangelo | Raphael | Leonardo da Vinci | He stood up to do it. The story that he lay on his back isn’t true.
Who was the last queen of Hawaii? | Liliʻuokalani | Kaʻahumanu | Emma | She also wrote the song “Aloha ʻOe”.
In what year did Hawaii become a state? | 1959 | 1941 | 1972 | Alaska joined the same year.
Where were the first modern Olympics held, in 1896? | Athens | Paris | London | Winners got a silver medal and an olive branch.
Which city was buried when Mount Vesuvius erupted? | Pompeii | Carthage | Troy | Bread was found still in the ovens.
Who was called the Lady with the Lamp? | Florence Nightingale | Clara Barton | Emily Dickinson | She was also brilliant with charts, and used them to save lives.
Where did the D-Day landings happen? | Normandy | Sicily | Belgium | It was June 6, 1944.
What city was the first U.S. capital under the Constitution? | New York | Philadelphia | Boston | George Washington was sworn in there in 1789.
How long did the Hundred Years’ War last? | 116 years | 100 years | 84 years | It was England against France, on and off.
Who stayed in orbit while the first two astronauts walked on the Moon? | Michael Collins | John Glenn | Jim Lovell | Each time he passed behind the Moon, he was out of touch with everyone.
Whose math did John Glenn ask to have checked before he orbited Earth? | Katherine Johnson’s | Sally Ride’s | Mae Jemison’s | He wouldn’t go until she had checked the computer’s numbers by hand.
Who was the first American woman in space? | Sally Ride | Mae Jemison | Christa McAuliffe | It was 1983, and she was 32.
Which Underground Railroad hero also worked as a spy for the Union? | Harriet Tubman | Sojourner Truth | Ida B. Wells | She helped lead a river raid that freed more than 700 people.
About how old was King Tut when he became pharaoh? | About 9 | About 19 | About 40 | He died at around 18 or 19.
Who is on the ten-dollar bill? | Alexander Hamilton | Thomas Jefferson | John Adams | He was never president. He was the first Treasury secretary.
What language did Jesus most likely speak every day? | Aramaic | Latin | Arabic | A few of his Aramaic words are kept in the Gospels, like “Abba”.
What was the Eiffel Tower built for? | A World’s Fair | A royal wedding | A war memorial | It was only meant to stand for 20 years.
About how long did it take to build the Leaning Tower of Pisa? | About 200 years | About 20 years | About 5 years | It started to lean before they were even done.
Where was Coca-Cola first sold? | At a pharmacy | At a ballpark | On a train | It was five cents a glass, in Atlanta, in 1886.
What did people use before rubber erasers? | Bread | Wax paper | Sandpaper | A soft, rolled-up bit of bread lifts pencil right off.
In 1830s America, tomato pills were sold as what? | Medicine | Candy | Plant food | They promised to cure nearly everything.
Who was the teddy bear named after? | Theodore Roosevelt | Edward the Seventh | A circus bear | He had refused to shoot a bear on a hunting trip.
Who was the first emperor of Rome? | Augustus | Julius Caesar | Nero | The month of August is named after him.
What disease was the first vaccine for? | Smallpox | Polio | Measles | “Vaccine” comes from the Latin word for cow, because it was made from cowpox.
What was the first animal to orbit Earth? | A dog | A monkey | A cat | Her name was Laika, and she flew in 1957.
Where did Martin Luther King Jr. give his “I Have a Dream” speech? | The Lincoln Memorial | The U.S. Capitol | The Selma bridge | He left his notes behind for the “dream” part.
Which American volcano blew its top in 1980? | Mount St. Helens | Mount Rainier | Mount Hood | It lost about 1,300 feet of its height.
What was Istanbul called before? | Constantinople | Alexandria | Babylon | And before that, it was Byzantium.
What did the Dutch call New York City? | New Amsterdam | New London | New Rotterdam | The Dutch built a wall there, and it became Wall Street.
Who is the sandwich named after? | An English earl | A beach town baker | A French chef | The story goes that he wanted to eat without leaving his card table.
What was the first message sent over the early internet? | “Lo” | “Hello, world” | “Testing” | They were typing “login” in 1969 and it crashed after two letters.
What was the first thing ever scanned with a store barcode? | A pack of gum | A can of soup | A box of cereal | It was Wrigley’s, in Ohio, in 1974.
Which queen ruled Britain for more than 70 years? | Elizabeth the Second | Victoria | Elizabeth the First | Victoria comes second, with more than 63.
Who is credited with the first published computer program? | Ada Lovelace | Alan Turing | Grace Hopper | She wrote it in the 1840s, for a machine that was never finished.`
};
/* a short name for each question that stays the same when lines are added or moved */
const nick = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
export const ALL = Object.entries(BANK).flatMap(([k, t]) => t.trim().split('\n').map(l => { const [q, a, b, c, w] = l.split('|').map(x => x.trim()); return { id: nick(q), k, q, a, no: [b, c], why: w }; }));

/* Which one to ask. New ones first, a different subject from last time, and one you missed comes back after a while.
   log: { n: how many so far, last: subject, d: { id: [asked at number, 1 right or 0 wrong] } } */
export function choose(L, log, rnd = Math.random) {
  const n = log.n || 0, d = log.d || {}, any = A => A[Math.floor(rnd() * A.length)], other = A => { const B = A.filter(q => q.k !== log.last); return B.length ? B : A; };
  const again = L.filter(q => d[q.id] && !d[q.id][1] && n - d[q.id][0] >= 10); if (again.length && n % 4 === 3) return again.sort((a, b) => d[a.id][0] - d[b.id][0])[0];
  const fresh = L.filter(q => !d[q.id]); if (fresh.length) { const by = {}; other(fresh).forEach(q => (by[q.k] ||= []).push(q)); return any(any(Object.values(by))); }
  return any(other([...L].sort((a, b) => d[a.id][0] - d[b.id][0]).slice(0, Math.ceil(L.length / 3))));
}
export function mark(log, q, ok) { const n = (log.n || 0) + 1; return { ...log, n, r: (log.r || 0) + (ok ? 1 : 0), s: ok ? (log.s || 0) + 1 : 0, last: q.k, d: { ...(log.d || {}), [q.id]: [n, ok ? 1 : 0] } }; }
const mix = A => { A = [...A]; for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };

/* ---------- on screen ---------- */
const KEY = 'mc-q', AWAY = 15 * 6e4; let up = null, left = 0;
const seen = () => { try { return sessionStorage.getItem(KEY); } catch { return '1'; } };
/* opened fresh, or back after a real break. Popping out to answer a text doesn't count */
document.addEventListener('visibilitychange', () => { if (document.hidden) { left = Date.now(); return; } if (left && Date.now() - left > AWAY && db.mode !== 'gate') { try { sessionStorage.removeItem(KEY); } catch { } ask(); } });
/* resolves once she's through, whichever answer she gave */
export function ask(force) {
  if (up) return up; if (!force && (seen() || !settings().ask)) return Promise.resolve();
  return up = new Promise(done => {
    const q = choose(pool(), get('quiz', 'main') || {}), [name, pic, col] = KINDS[q.k], O = mix([q.a, ...q.no]), e = document.createElement('div'); e.id = 'quiz'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-labelledby', 'quizq');
    e.innerHTML = `<div class="qz"><h1><span>Quick one</span></h1><section class="pn"><span class="qk" style="--c:${col}">${ico(pic)}${name}</span><h2 id="quizq" tabindex="-1">${esc(q.q)}</h2><div class="qo">${O.map((o, i) => `<button class="bt" type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div><div class="qr" role="status"></div></section></div>`;
    const paper = window.mcIntro?.paper?.(); if (paper) { paper.className = 'qbg'; e.prepend(paper); } document.body.append(e); $('#app').inert = true; document.documentElement.classList.add('asking'); setTimeout(() => $('#quizq', e)?.focus({ preventScroll: true }), 30);
    const size = () => { const p = window.mcIntro?.paper?.(), o = $('.qbg', e); if (p && o) { p.className = 'qbg'; o.replaceWith(p); } }; addEventListener('resize', size);
    const close = () => { removeEventListener('resize', size); $('#app').inert = false; document.documentElement.classList.remove('asking'); up = null; const bye = () => { e.remove(); }; if (matchMedia('(prefers-reduced-motion:reduce)').matches || settings().calm) bye(); else { e.style.pointerEvents = 'none'; e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-26px)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished.then(bye, bye); } done(); };
    let over = false; e.addEventListener('click', x => {
      if (x.target.closest('[data-go]')) return close(); const b = x.target.closest('[data-o]'); if (!b || over) return; over = true; const ok = O[b.dataset.o] === q.a, log = mark(get('quiz', 'main') || {}, q, ok); try { sessionStorage.setItem(KEY, '1'); } catch { }
      e.querySelectorAll('[data-o]').forEach(o => { const right = O[o.dataset.o] === q.a; o.disabled = true; o.classList.add(right ? 'yes' : o === b ? 'no' : 'dim'); if (right || o === b) o.insertAdjacentHTML('afterbegin', ico(right ? 'check' : 'x')); });
      $('.qr', e).innerHTML = `<h3>${ok ? 'You got it!' : 'Not this time.'}</h3><p>${ok ? '' : `The answer is <b>${esc(q.a)}</b>. `}${esc(q.why)}</p>${ok && log.s > 1 ? `<p class="note">That’s ${log.s} in a row.</p>` : ''}<button class="bt go big" type="button" data-go>Let’s go</button>`;
      if (ok) burst(b, ['YES!', 'NAILED IT!', 'BOOM!', 'SMART!'][log.n % 4]); $('[data-go]', e).focus({ preventScroll: true }); $('[data-go]', e).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); put('quiz', { ...log, id: 'main' }); if (db.mode === 'live') setTimeout(() => pull(true), 1500);
    });
  });
}
