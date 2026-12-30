"""
Builds the offline UK Neural Voice Pack (en-GB-LibbyNeural) for Vroom Vroom Explorer:
  - audio/voice_pack.bin   : concatenated silence-trimmed 24kbps mono MP3 clips
  - audio/voice_index.json : lookup table { phrases: {normKey: [off, len]}, names: {normKey: [off, len]}, aliases: {...} }

Uses edge-tts + ffmpeg, caching individual raw clips in .voice_cache/ so future additions
(e.g. adding new names or phrases) only synthesise the new clips in seconds!
"""
import asyncio, hashlib, json, os, re, shutil, subprocess, sys, unicodedata
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.path.join(ROOT, ".voice_cache")
AUDIO_DIR = os.path.join(ROOT, "audio")
os.makedirs(CACHE_DIR, exist_ok=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICE = "en-GB-LibbyNeural"
RATE = "-4%"
FFMPEG = shutil.which("ffmpeg") or r"C:\Tools\ffmpeg\bin\ffmpeg.exe"

def norm_key(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode("ascii")
    s = s.lower().strip()
    s = s.replace("\u2014", " ").replace("-", " ").replace("'", "")
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

# ---------------- 1. All Game Phrases & Stitchable Segments ----------------
VEHICLES_LOWER = [
    "car", "jeep", "tractor", "bmx", "dirt bike", "road bike", "quad", "atv", "off-road 4x4", "monster truck",
    "raft", "rowing boat", "canoe", "kayak", "jet ski", "speedboat", "submarine",
    "biplane", "prop plane", "helicopter", "supersonic jet",
    "rocket ship", "space shuttle", "alien ufo", "star cruiser"
]

PHRASES = [
    # Greetings & menu
    "Hello", "Welcome to Vroom Vroom Explorer!",
    "Tap the big green button when you're ready to go driving!",
    "Well done!", "Well done,", "Great job!", "Great job,",
    "Let's go for a wonderful drive together!",
    "Let's go driving!", "Where shall we explore today?",
    "Let's go!", "Let's go,", "Where shall we drive today?",
    "Welcome to the garage!", "Welcome to the garage,",
    "Hooray!", "You did it!", "Super clever!", "Wow!", "Wow,",
    "You did it without even asking!", "You turned your lights on all by yourself!",
    "Pop things on the road to get coins.", "We need more coins!",
    # Numbers
    "One!", "Two!", "Three!", "Four!", "Five!", "Six!", "Seven!", "Eight!",
    # Safety & Start
    "Let's put your lifejacket on first", "so you stay safe on the water!",
    "Let's put your helmet on first", "Drag the helmet onto your head.",
    "Let's put your space helmet on first",
    "Let's put your seatbelt on first", "Give the driver a tap.",
    "Click! Your seatbelt is on, nice and safe!",
    "Lifejacket on, nice and safe!", "Lifejacket on, nice and safe",
    "Helmet on, nice and safe!", "Helmet on, nice and safe",
    "Press the right arrow to go!", "Press go!",
    "Hold on!", "Hold on,",
    "Put your lifejacket on first so you're safe on the water.",
    "It won't go without your safety helmet on first.",
    "Seatbelt on first!", "Seatbelt on first,",
    # Friends & Drop-off
    "Look!", "Look,", "it's", "Now drag", "Drag",
    "You picked up", "all by yourself!",
    "No more seats!", "rides a bike.", "Helmet on!",
    "paddles along behind in a little boat!",
    "swims along in a diving bubble!",
    "needs a helmet too!", "needs a lifejacket too!",
    "Seatbelt for", "Tap",
    "Click!", "is safe.", "Lifejacket on!",
    "We are back at home for", "We are back at the dock for", "We are back at the reef home for",
    "is home safe and sound!", "Bye-bye",
    # Tools & Blockers
    "You found an Axe!", "You found a Hammer!", "You found a Spade!", "You found a Key!",
    "Hmm, try the Axe!", "Hmm, try the Hammer!", "Hmm, try the Spade!", "Hmm, try the Key!",
    "You used the axe all by yourself!", "You used the hammer all by yourself!",
    "You used the spade all by yourself!", "You used the key all by yourself!",
    "Oh look, a big tree across the road! Drag the axe over to chop it down.",
    "Timber! Down goes the tree!",
    "There's a giant rock in the way! Drag the hammer over to smash it.",
    "Smash! The rock is all gone!",
    "Look at all that deep snow! Drag the spade over to dig a path.",
    "Dig, dig, dig! The snow is all clear!",
    "The farm gate is locked! Drag the golden key over to unlock it.",
    "Click! The gate is wide open!",
    # Bridges
    "Oh no, a river!", "Let's build a bridge!", "Let's build a bridge",
    "Drag the wooden planks across the water.", "You built a bridge!",
    "Look, a river! Barrels float on water, so drag the barrels in to make a bridge.",
    "It floats!", "now drive across!",
    "Draw a bridge across the water with your finger, all the way from one side to the other!",
    "you drew a wonderful bridge!", "Longer! Draw all the way across!",
    # Mini-games
    "There are old tyres all over the road! Let's stack them neatly at the side.",
    "Five tyres, all neat and tidy!",
    "Oh dear,", "Oh dear!", "there's rubbish in the water!",
    "Let's pop it into the recycling net to keep the sea clean!",
    "there's space junk floating around!", "Let's pop it into the recycling satellite!",
    "Oh dear, there's rubbish on the way! Let's pop it all into the bin.",
    "All clean! The sea creatures say thank you!", "All clean! The sea creatures say thank you",
    "All clean and tidy! Thank you for helping!", "All clean and tidy! Thank you for helping",
    "Oh look, lost sheep on the road! Help herd them home through the gate.",
    "Four happy sheep, all safe in their field!",
    # Traffic lights & Crossings
    "Red light — let's stop and wait.", "Amber light — get ready!", "Green light — off we go!",
    "Red means stop", "Amber means get ready", "Green means go",
    "Stop!", "Stop,",
    "Let's wait for the ducks to cross.", "Let's wait for the cows to cross.",
    "Let's wait for the penguins to cross.", "Let's wait for the crabs to cross.",
    "Let's wait for the dolphins to swim across.", "Let's wait for the sea turtles to swim across.",
    "Let's wait for the octopuses to swim across.", "Let's wait for the little fish to swim across.",
    "Let's wait for the dinosaurs to cross.", "Let's wait for the safari animals to cross.",
    "Let's wait for the birds to fly across.", "Let's wait for the friendly aliens to float across.",
    "All across! Bye bye! Off we go!",
    # Tunnel, Fuel, Wash, Flat, Ramp, Treasure, Turnaround
    "Ooh, it's dark inside the tunnel", "Tap the lightbulb to switch your lights on.",
    "Ooh, it's dark down in the deep sea cave", "Tap the lightbulb to switch your submarine searchlight on.",
    "Lights on! Now we can see where we're going!",
    "Out of the tunnel! Lights off.", "Out of the cave! Lights off.",
    "Our fuel is getting low", "Drag the fuel nozzle over to fill up.",
    "Glug glug glug! Filling up!", "Full tank!", "fuel gives us the energy to go!",
    "Look how muddy we got", "Rub all over to wash it clean!", "Sparkly clean!",
    "we've got a flat tyre!", "Drag the spare wheel over to fix it.",
    "Oh no,", "we've got a flat tyre! Drag the spare wheel over to fix it.",
    "All fixed!", "the new wheel is on!",
    "Wheee!", "Big jump!", "Big jump", "Up in the air!",
    "Awesome air time!", "Awesome air time",
    "Zoom! Super space flying!", "Wheee! Rainbow boost ring!",
    "Uh-oh", "bubbling quicksand!", "Drag the silver winch hook onto the tree to pull us out!",
    "bubbling quicksand! Drag the silver winch hook onto the tree to pull us out!",
    "Pull, pull, pull! Right out of the quicksand!",
    "Great winching", "Safe and clear!",
    "needs new tyres for the boulders!", "needs new tyres for the quicksand!",
    "Ooh, look", "A sunken treasure chest!", "Drag the golden key over to unlock it!",
    "A sunken treasure chest! Drag the golden key over to unlock it!",
    "Try the golden key!", "Treasure!", "Look at all that shiny gold",
    "Treasure! Look at all that shiny gold!", "Treasure! Look at all that shiny gold",
    "All clean!", "The sea creatures say thank you", "All clean and tidy!", "Thank you for helping",
    "Outer space is sparkly clean!", "needs a space helmet too!", "Space helmet on!",
    "Now press the left arrow to drive back!", "Off we go back the other way!",
    "Halfway there", "Time to turn around and head back the other way!",
    # Pit Stop & Stuck
    "needs new tyres for the snow!", "needs new tyres for the mud!",
    "needs new tyres for the deep mud!", "needs new tyres for the sand!",
    "Tap the pit stop to change to snow tyres.",
    "Tap the pit stop to change to mud tyres.",
    "Tap the pit stop to change to bigger tyres.",
    "Pit stop! Which tyres for the snow? Tap the snowflake!",
    "Pit stop! Which tyres for the mud? Tap the muddy ones!",
    "Pit stop! We need bigger tyres. Tap the big ones!",
    "Not those. Try the snowflake tyres!", "Not those. Try the mud tyres!", "Bigger! Try the big tyres!",
    "Now we need bigger ones! Tap the big tyres.", "off we go!",
    # Garage & Upgrades
    "Cars, bikes and trucks!", "Boats and submarine!", "Planes and rockets!", "Colours!", "Hero skins!", "Tyres!",
    "Engines! Upgrade to go faster!", "Horns! Beep beep!",
    "Awesome look!", "Super cool!", "Plain paint!",
    "Road tyres! Smooth for the road.", "Snow tyres! They grip the snow and ice.",
    "Mud tyres! Big chunky bumps grip the mud.",
    "Small tyres.", "Medium tyres. A bit bigger!", "Big tyres! Great for off road.",
    "Engine one.", "Engine two! Faster!", "Engine three! Super fast!",
    "Red!", "Blue!", "Green!", "Yellow!", "Orange!", "Purple!", "Pink!", "White!", "Black!",
    # Level names
    "Town!", "Farm!", "Forest!", "Mud!", "Dirt Track!", "BMX Dunes!", "Monster Hills!",
    "Snow!", "Jurassic!", "Safari!", "Building Site!", "Beach!", "Boat Bay!", "Under the Sea!",
    "Sky Clouds!", "Outer Space!",
    # Obstacles
    "Cone!", "Traffic cone!", "Stop sign!", "Give way sign!", "Speed sign!", "Barrel!", "Box!", "Crate!",
    "Hay bale!", "Pumpkin!", "Milk churn!", "Mushroom!", "Log!", "Pine cone!", "Old tyre!",
    "Snowman!", "Present!", "Ice block!", "Sandcastle!", "Beach ball!", "Bucket!",
    "Road works sign!", "Bricks!", "Buoy!", "Floating log!", "Rubber duck!", "Life ring!",
    "Coral!", "Giant clam!", "Seaweed!",
    "Dino egg!", "Jungle fern!", "Amber stone!", "Savannah bush!", "Bongo drum!",
    "Fluffy cloud!", "Balloon!", "Space rock!", "Shooting star!",
    # Vehicle facts
    "Car! It has four wheels and a cosy cabin.",
    "Jeep! Strong and sturdy for bumpy off-road tracks.",
    "Tractor! Huge wheels at the back and smaller wheels at the front.",
    "Dirt bike! Fast on off-road tracks and loves jumping ramps. Always wear a helmet!",
    "Road bike! Two wheels and super speedy on smooth roads. Helmet on!",
    "Quad bike! Four chunky wheels and handlebars. Helmet on!",
    "A T V! All-terrain vehicle — built to go almost anywhere! Helmet on!",
    "Monster truck! Giant bouncy wheels for climbing big hills and ramps!",
    "Wooden raft! Logs float right on top of the water. Lifejacket on!",
    "Rowing boat! Pull the two wooden oars to row across the water!",
    "Canoe! Dip your paddle in the water to glide along the river!",
    "Kayak! Its paddle has a blade on both ends so you can zip left and right!",
    "Jet ski! An engine shoots a jet of water out the back to zoom across the waves!",
    "Speedboat! A powerful outboard engine spins the propeller underneath!",
    "Submarine! It dives deep under the sea with a periscope and a spinning propeller!",
    "B M X bike! Lightweight stunt bike with trick pegs for huge jumps. Helmet on!",
    "Four by four crawler! High suspension, roof lights, and a front winch for climbing rocks and deep mud!",
    "Biplane! Two stacked wings and a spinning propeller at the front. Pilot helmet on!",
    "Propeller plane! Smooth single wings and a fast nose propeller to zoom through the clouds!",
    "Helicopter! Giant spinning rotor blades lift it straight up into the sky!",
    "Supersonic jet! Swept wings and a roaring jet engine for super speedy flying!",
    "Rocket ship! Blasts off into outer space with fiery boosters! Space helmet on!",
    "Space shuttle! Flies like a rocket in space and glides home like an aeroplane!",
    "Flying saucer U F O! Glowing rainbow lights zoom smoothly around the stars!",
    "Star cruiser! Twin glowing star boosters for exploring the whole galaxy!",
    # Vehicle parts
    "Trick pegs! For awesome stunt jumps!", "Pedals! Push them fast to jump high!",
    "Winch! It pulls you out of mud and quicksand!", "Snorkel! Helps the engine breathe in shallow rivers!",
    "Roof lights!", "Wings! They lift the plane up into the sky!",
    "Propeller! It spins super fast to pull the plane forward!", "Tail fin! It helps the plane steer straight!",
    "Rotor blades! They spin fast to lift straight up!", "Tail rotor! It keeps the helicopter steady!",
    "Landing skids! For gentle touchdowns!", "Jet engine! Roaring power for supersonic speed!",
    "Swept wings! Built for super fast flying!", "Rocket boosters! Blast off into outer space!",
    "Nose cone! Pointy for zooming through the sky!", "Tail fins!",
    "Glass dome! Great view of all the stars!", "Rainbow lights! Glowing all around the saucer!",
    "Hover beam! Makes the saucer float smoothly!",
    "Wheel", "Giant wheel!", "Headlight", "Window", "Door", "Bonnet", "Bonnet. The engine is under here!",
    "Exhaust pipe", "Boot", "Mirror", "Roof", "Spare wheel", "Roll bar. It keeps you safe!",
    "Windscreen", "Trailer", "Cab", "Engine", "Handlebars", "Seat", "Fuel tank",
    "Mudguard", "Roll cage. It keeps you safe!", "Springs. They make it bouncy!",
    "Flames! Just for fun!",
    "Wooden logs. Wood floats on water!", "Rope. It ties the logs together!", "Flag! It blows in the wind!",
    "Oars! Pull them to row the boat!", "Hull. It keeps the water out!", "Bow. That is the front of a boat!",
    "Paddle! Dip it in the water to move!", "Canoe hull. Long and pointy to glide smoothly!",
    "Double paddle! It has a blade on both ends!", "Cockpit. You sit right inside here!",
    "Handlebars! Turn them to steer on the waves!", "Water jet! It shoots water out to zoom forward!",
    "Outboard engine! It powers the speedboat!", "Propeller! It spins fast under the water!",
    "Windscreen! It stops water splashing your face!",
    "Searchlight! For seeing deep under the sea!", "Periscope! For peeking up above the waves!",
    "Propeller! It spins to push the submarine through the water!",
    "Porthole window! Look, you are inside!", "Conning tower",
]

# Add vehicle-specific dynamic fragments so every vehicle works seamlessly with names!
for v in VEHICLES_LOWER:
    PHRASES.append(f"into the {v}!")
    PHRASES.append(f"out of the {v} to say bye-bye!")
    PHRASES.append(f"your {v}")
    PHRASES.append(f"Tap on the {v} to learn all its parts.")

# ---------------- 2. Comprehensive UK Kids' Names + Matt's Requested Names + Heroes ----------------
# Format: either "Name" or ("KeyName", "Spoken Pronunciation")
NAMES_RAW = [
    # Matt's exact requested names & heroes (with exact pronunciations!)
    "Luca",
    ("Esme", "Esmay"),
    "Dexter",
    "Flynn",
    "Hulk",
    "Spider-Man",
    "Captain America",
    "Black Panther",
    "Iron Man",
    "Holly",
    "Hallie",
    ("Raffy", "Raffie"),
    "Jazmine",
    "Georgia",
    "Kleo",
    "Zach",
    # Default & popular kid/hero/family names
    "Mikey", "Ava", "Sam", "Mia", "Leo", "Zoe", "Max",
    "Mummy", "Daddy", "Mum", "Dad", "Nanny", "Nana", "Granny", "Grandma", "Grandad", "Grandpa",
    "Uncle", "Auntie", "Brother", "Sister", "Baby",
    "Batman", "Superman", "Thor", "Deadpool", "Wolverine", "Flash", "Spidey",
    "Sonic", "Mario", "Luigi", "Bluey", "Bingo", "Peppa", "Chase", "Marshall", "Skye", "Rubble", "Buzz", "Woody",
    # Top UK Boys' Names & Nicknames
    "Oliver", "Ollie", "Noah", "Arthur", "George", "Harry", "Jack", "Charlie", "Theo", "Theodore",
    "Oscar", "Freddie", "Alfie", "Henry", "Archie", "Teddy", "Thomas", "Tom", "Tommy", "Finley", "Finn",
    "Lucas", "Luke", "Roman", "Isaac", "Jude", "Albie", "Elijah", "Eli", "Edward", "Eddie", "Harrison",
    "Rory", "James", "Jamie", "William", "Will", "Liam", "Joshua", "Josh", "Sebastian", "Seb",
    "Louie", "Louis", "Reggie", "Mason", "Jacob", "Jake", "Ethan", "Ezra", "Oakley", "Ronnie",
    "Hudson", "Frankie", "Reuben", "Hugo", "Alexander", "Alex", "Logan", "Toby", "Dylan",
    "Benjamin", "Ben", "Benji", "Matthew", "Matt", "Matty", "Billy", "Bobby", "Danny", "Daniel", "Dan",
    "Joey", "Joseph", "Joe", "Johnny", "John", "Milo", "Sonny", "Stanley", "Stan", "Zachary",
    "Adam", "Aiden", "Albert", "Alec", "Alistair", "Arlo", "Asher", "Ashton", "Austin",
    "Bailey", "Barnaby", "Beau", "Blake", "Bodhi", "Bradley", "Brodie", "Caleb", "Callum", "Cameron",
    "Carter", "Casper", "Chester", "Christian", "Christopher", "Chris", "Cody", "Cole", "Connor", "Cooper",
    "Corey", "Damian", "David", "Declan", "Dominic", "Dominik", "Drew", "Eden", "Elliot", "Ellis",
    "Emmett", "Enzo", "Eric", "Evan", "Ewan", "Ezekiel", "Fabian", "Felix", "Fergus", "Finlay",
    "Fletcher", "Fraser", "Frederick", "Gabriel", "Gabe", "Gideon", "Grayson", "Gus", "Hamish", "Harley",
    "Harvey", "Hayden", "Hector", "Hunter", "Ibrahim", "Idris", "Izaak", "Jace", "Jackson", "Jaxon",
    "Jay", "Jayden", "Jesse", "Jenson", "Joel", "Jonah", "Jonathan", "Jordan", "Julian", "Kai",
    "Kaleb", "Kayden", "Keaton", "Kieran", "Kian", "Kit", "Kobe", "Koby", "Kyle", "Lachlan",
    "Landon", "Lennox", "Lenny", "Leon", "Levi", "Lewis", "Lincoln", "Lloyd", "Lochlan", "Lorenzo",
    "Lukas", "Lyle", "Mac", "Maddox", "Malachi", "Malcolm", "Marcus", "Marley", "Marshall", "Martin",
    "Mateo", "Matteo", "Maxwell", "Micah", "Michael", "Mike", "Miles", "Myles", "Morgan", "Muhammad",
    "Nathan", "Nathaniel", "Nate", "Neil", "Nicholas", "Nick", "Nicky", "Nico", "Nikolas", "Nolan",
    "Otis", "Otto", "Owen", "Paddy", "Parker", "Patrick", "Paul", "Percy", "Peter", "Pete",
    "Philip", "Phoenix", "Quinn", "Rafael", "Ralph", "Ralphie", "Ray", "Raymond", "Reece", "Remy",
    "Rex", "Rhys", "Richard", "Richie", "Riley", "River", "Robbie", "Robert", "Robin", "Rocco",
    "Rohan", "Romeo", "Ronan", "Rowan", "Roy", "Rupert", "Ryan", "Sammy", "Samuel", "Saul",
    "Scott", "Sean", "Seth", "Shaun", "Sidney", "Sid", "Silas", "Simon", "Spencer", "Stefan",
    "Stephen", "Steve", "Tate", "Taylor", "Theo", "Timothy", "Tim", "Timmy", "Tobias", "Tomas",
    "Travis", "Tristan", "Troy", "Tyler", "Victor", "Vincent", "Vinnie", "Walter", "Warren", "Wesley",
    "Wilfred", "Winston", "Wyatt", "Xander", "Xavier", "Yusuf", "Zain", "Zane", "Zion",
    # Top UK Girls' Names & Nicknames
    "Olivia", "Amelia", "Isla", "Lily", "Freya", "Ivy", "Florence", "Willow", "Poppy", "Sienna",
    "Sofia", "Sophia", "Grace", "Gracie", "Elsie", "Evie", "Harper", "Rosie", "Daisy", "Phoebe",
    "Maya", "Millie", "Evelyn", "Ruby", "Isabella", "Isabelle", "Isobel", "Izzy", "Matilda", "Tilly",
    "Emily", "Ella", "Charlotte", "Lottie", "Maisie", "Aria", "Luna", "Bonnie", "Alice", "Chloe",
    "Mila", "Lola", "Sophie", "Layla", "Erin", "Clara", "Mabel", "Niamh", "Orla", "Bella",
    "Molly", "Hannah", "Lucy", "Ellie", "Emma", "Nancy", "Rose", "Amber", "Imogen", "Scarlett",
    "Zara", "Abigail", "Abby", "Ada", "Adele", "Aimee", "Alana", "Alba", "Alexa", "Alexandra",
    "Alexis", "Alisha", "Alivia", "Amara", "Amelie", "Amina", "Amy", "Anastasia", "Angel", "Anna",
    "Annabel", "Annabelle", "Annie", "Anya", "Arabella", "Ariana", "Arianna", "Astrid", "Athena", "Aubrey",
    "Audrey", "Aurelia", "Aurora", "Autumn", "Ayla", "Beatrice", "Bea", "Betsy", "Betty", "Billie",
    "Blossom", "Brooke", "Caitlin", "Callie", "Camilla", "Cara", "Carmen", "Caroline", "Cassie", "Catherine",
    "Cece", "Celia", "Cerys", "Charlie", "Clementine", "Cleo", "Clover", "Coco", "Connie", "Cora",
    "Darcie", "Darcy", "Delilah", "Demi", "Diana", "Dolly", "Dottie", "Eden", "Edie", "Edith",
    "Eleanor", "Elena", "Eliana", "Eliza", "Elizabeth", "Elodie", "Eloise", "Elouise", "Elsa", "Emilia",
    "Emmie", "Erica", "Estelle", "Esther", "Etta", "Eva", "Eve", "Faith", "Faye", "Felicity",
    "Fern", "Fia", "Fiona", "Flora", "Francesca", "Frankie", "Gabriella", "Gemma", "Genevieve", "Georgie",
    "Gigi", "Gwen", "Hailey", "Harriet", "Hattie", "Hazel", "Heidi", "Helena", "Hettie", "Honey",
    "Hope", "Ida", "Iona", "India", "Indie", "Indigo", "Ines", "Iris", "Isabel", "Isadora",
    "Jade", "Jemima", "Jenna", "Jennifer", "Jenny", "Jessica", "Jess", "Jessie", "Jodie", "Joanna",
    "Joni", "Josephine", "Josie", "Joy", "Julia", "Juliet", "June", "Juno", "Kara", "Kate",
    "Katherine", "Katie", "Kayla", "Keira", "Kendra", "Kiara", "Kim", "Kira", "Kirsty", "Kitty",
    "Klara", "Lacey", "Laila", "Lana", "Lara", "Laura", "Lauren", "Leah", "Leila", "Lena",
    "Lexi", "Lexie", "Lia", "Libby", "Lila", "Lilah", "Lilian", "Liliana", "Lillian", "Lillie",
    "Lilly", "Lina", "Livia", "Lois", "Lola", "Lorelei", "Louisa", "Louise", "Lucia", "Lucie",
    "Lydia", "Lyla", "Lyra", "Maddie", "Maddison", "Madeleine", "Madeline", "Madison", "Mae", "Maeve",
    "Maggie", "Maisy", "Malia", "Margo", "Margot", "Maria", "Marie", "Marley", "Marnie", "Martha",
    "Mary", "Maryam", "Maud", "Mavis", "Maxine", "May", "Megan", "Meg", "Melanie", "Melissa",
    "Melody", "Meredith", "Miah", "Michelle", "Miley", "Mina", "Minnie", "Mira", "Miriam", "Misty",
    "Mya", "Myla", "Nadia", "Naomi", "Natalia", "Natalie", "Natasha", "Nell", "Nellie", "Nelly",
    "Nevaeh", "Nia", "Nicole", "Nina", "Noemi", "Nora", "Norah", "Nova", "Nyla", "Octavia",
    "Olive", "Ophelia", "Ottilie", "Paige", "Paisley", "Paloma", "Patsy", "Paula", "Pearl", "Penelope",
    "Penny", "Peyton", "Philippa", "Pippa", "Polly", "Primrose", "Priya", "Quinn", "Rachael", "Rachel",
    "Rae", "Raya", "Rebecca", "Rebekah", "Remi", "Renee", "Rhea", "Rhiannon", "Ria", "Riley",
    "Rita", "River", "Robyn", "Romilly", "Romy", "Rory", "Rosa", "Rosalie", "Rosalind", "Rosemary",
    "Rowan", "Roxanne", "Roxy", "Raya", "Sabrina", "Sadie", "Saffron", "Sage", "Sally", "Sam",
    "Samantha", "Sami", "Sara", "Sarah", "Sasha", "Savannah", "Selena", "Serena", "Shannon", "Sian",
    "Sienna", "Skylar", "Sloane", "Sonia", "Sora", "Soraya", "Stacey", "Stella", "Stephanie", "Stevie",
    "Summer", "Sunny", "Susan", "Susie", "Sutton", "Sylvia", "Sylvie", "Tabitha", "Talia", "Tallulah",
    "Tamara", "Tamsin", "Tanya", "Tara", "Tasha", "Tatum", "Taylor", "Teagan", "Tegan", "Teresa",
    "Tessa", "Tess", "Thalia", "Thea", "Theodora", "Tia", "Tiana", "Tiffany", "Tilda", "Tilly",
    "Tina", "Tori", "Tracy", "Trinity", "Trixie", "Uma", "Una", "Valentina", "Valerie", "Vanessa",
    "Vera", "Verity", "Veronica", "Victoria", "Vicky", "Vienna", "Violet", "Vivian", "Vivienne",
    "Wendy", "Whitney", "Willa", "Winnie", "Winter", "Wren", "Wynter", "Xanthe", "Yasmin", "Yasmine",
    "Zahara", "Zaina", "Zelda", "Zia", "Zoe", "Zoey", "Zoya", "Zuri",
    # Extra alternative spellings mapped cleanly as explicit aliases
]

EXPLICIT_ALIASES = {
    "esmay": "esme", "esmae": "esme", "ezme": "esme", "ezmae": "esme", "ezmay": "esme",
    "luka": "luca", "lucca": "luca", "louca": "luca",
    "flin": "flynn", "flinn": "flynn", "flyn": "flynn",
    "raffie": "raffy", "raffi": "raffy", "rafy": "raffy", "rafi": "raffy", "rafie": "raffy",
    "halli": "hallie", "hally": "hallie", "halle": "hallie", "haley": "hallie", "halie": "hallie",
    "holli": "holly", "hollie": "holly", "holley": "holly",
    "jasmine": "jazmine", "jasmin": "jazmine", "jazmin": "jazmine", "jazmyn": "jazmine", "jasmyn": "jazmine", "jaz": "jazmine",
    "jorja": "georgia", "jorgia": "georgia", "georga": "georgia",
    "cleo": "kleo", "clio": "kleo", "klio": "kleo",
    "zack": "zach", "zac": "zach", "zak": "zach", "zakk": "zach",
    "spiderman": "spider man", "spidey": "spider man", "spider man": "spider man",
    "ironman": "iron man", "iron man": "iron man",
    "blackpanther": "black panther", "panther": "black panther",
    "captainamerica": "captain america", "cap": "captain america",
    "the hulk": "hulk", "incredible hulk": "hulk",
    "miky": "mikey", "mikie": "mikey", "mickey": "mikey", "micky": "mikey",
    "dexta": "dexter", "dextor": "dexter",
    "olly": "ollie", "oli": "ollie", "olley": "ollie",
    "freddy": "freddie", "fredi": "freddie",
    "alfy": "alfie", "alphi": "alfie", "alphie": "alfie",
    "archy": "archie", "archi": "archie",
    "teddi": "teddy", "teddie": "teddy",
    "charley": "charlie", "charli": "charlie", "charly": "charlie",
    "milly": "millie", "milli": "millie",
    "evy": "evie", "evi": "evie", "evee": "evie",
    "sophy": "sophie", "sofi": "sophie", "sofie": "sophie",
    "kloe": "chloe", "khloe": "chloe",
    "lilly": "lily", "lilli": "lily", "lillie": "lily",
    "mollie": "molly", "molli": "molly",
    "elly": "ellie", "elli": "ellie",
    "katy": "katie", "katey": "katie", "kati": "katie",
    "zoey": "zoe", "zoi": "zoe",
    "sammi": "sammy", "sammie": "sammy",
    "jamie": "jamie", "jaime": "jamie", "jaymie": "jamie",
    "jaks": "jaxon", "jax": "jaxon", "jackson": "jackson",
    "reuben": "reuben", "ruben": "reuben",
    "finlay": "finley", "finnley": "finley",
    "tobie": "toby", "tobi": "toby",
    "mommie": "mummy", "mommy": "mummy", "mom": "mum",
    "dadda": "daddy", "dada": "daddy", "dadi": "daddy",
    "nanna": "nana", "nan": "nana", "nanny": "nanny",
    "granddad": "grandad", "gramps": "grandpa", "papa": "grandpa",
}

def trim_and_compress(raw_mp3, out_mp3):
    # Trim leading/trailing silence AND normalise every clip to uniform -16 LUFS / -2 dBTP so volume never swings!
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-i", raw_mp3,
        "-af", "silenceremove=start_periods=1:start_silence=0.015:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.015:start_threshold=-42dB,areverse,loudnorm=I=-16:TP=-2:LRA=7",
        "-ar", "22050", "-ac", "1", "-b:a", "24k",
        out_mp3
    ]
    subprocess.check_call(cmd)

NORM_DIR = os.path.join(ROOT, ".voice_cache_norm")
os.makedirs(NORM_DIR, exist_ok=True)

def ensure_normalized(src_mp3, norm_mp3):
    if os.path.isfile(norm_mp3) and os.path.getsize(norm_mp3) > 200:
        return norm_mp3
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-i", src_mp3,
        "-af", "loudnorm=I=-16:TP=-2:LRA=7",
        "-ar", "22050", "-ac", "1", "-b:a", "24k",
        norm_mp3
    ]
    subprocess.check_call(cmd)
    return norm_mp3

async def synth_one(sem, spoken_text, cache_key):
    h = hashlib.sha1(f"{VOICE}|{RATE}|{spoken_text}".encode("utf-8")).hexdigest()[:16]
    norm_mp3 = os.path.join(NORM_DIR, f"{h}.mp3")
    if os.path.isfile(norm_mp3) and os.path.getsize(norm_mp3) > 200:
        return norm_mp3
    old_mp3 = os.path.join(CACHE_DIR, f"{h}.mp3")
    if os.path.isfile(old_mp3) and os.path.getsize(old_mp3) > 200:
        loop = asyncio.get_running_loop()
        return await loop.run_in_executor(None, ensure_normalized, old_mp3, norm_mp3)
    raw_mp3 = os.path.join(CACHE_DIR, f"{h}_raw.mp3")
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(spoken_text, VOICE, rate=RATE)
                await comm.save(raw_mp3)
                if os.path.getsize(raw_mp3) < 200:
                    raise RuntimeError("Empty TTS file")
                loop = asyncio.get_running_loop()
                await loop.run_in_executor(None, trim_and_compress, raw_mp3, norm_mp3)
                try: os.remove(raw_mp3)
                except OSError: pass
                return norm_mp3
            except Exception as e:
                if attempt == 3:
                    raise RuntimeError(f"Failed TTS for {spoken_text!r}: {e}")
                await asyncio.sleep(0.8 * (attempt + 1))

async def main():
    # Deduplicate phrases & names
    phrase_map = {}
    for p in PHRASES:
        k = norm_key(p)
        if k and k not in phrase_map:
            phrase_map[k] = p

    name_map = {}
    for item in NAMES_RAW:
        if isinstance(item, tuple):
            key_str, spoken = item
        else:
            key_str, spoken = item, item
        k = norm_key(key_str)
        if k and k not in name_map:
            name_map[k] = spoken

    print(f"Synthesising {len(phrase_map)} phrases and {len(name_map)} names using {VOICE} ...")
    sem = asyncio.Semaphore(10)

    tasks = []
    keys_order = []
    for kind, mp in (("p", phrase_map), ("n", name_map)):
        for k, spoken in mp.items():
            keys_order.append((kind, k))
            tasks.append(synth_one(sem, spoken, f"{kind}:{k}"))

    results = []
    done = 0
    BATCH = 40
    for i in range(0, len(tasks), BATCH):
        chunk = await asyncio.gather(*tasks[i:i+BATCH])
        results.extend(chunk)
        done += len(chunk)
        print(f"  progress: {done}/{len(tasks)}")

    # Pack into single binary audio/voice_pack.bin + audio/voice_index.json
    pack_path = os.path.join(AUDIO_DIR, "voice_pack.bin")
    idx_path = os.path.join(AUDIO_DIR, "voice_index.json")
    phrases_idx = {}
    names_idx = {}
    offset = 0
    with open(pack_path, "wb") as out:
        for (kind, k), mp3_path in zip(keys_order, results):
            data = open(mp3_path, "rb").read()
            out.write(data)
            entry = [offset, len(data)]
            if kind == "p":
                phrases_idx[k] = entry
            else:
                names_idx[k] = entry
            offset += len(data)

    # Filter aliases to those whose target exists in names_idx
    aliases = {norm_key(a): norm_key(b) for a, b in EXPLICIT_ALIASES.items() if norm_key(b) in names_idx}

    index_obj = {
        "voice": VOICE,
        "phrases": phrases_idx,
        "names": names_idx,
        "aliases": aliases
    }
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(index_obj, f, separators=(",", ":"))

    print(f"DONE! voice_pack.bin = {offset:,} bytes ({offset/1024/1024:.2f} MB), "
          f"{len(phrases_idx)} phrases, {len(names_idx)} names, {len(aliases)} aliases.")

if __name__ == "__main__":
    asyncio.run(main())
