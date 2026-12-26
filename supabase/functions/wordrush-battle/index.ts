import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
const notifyRoom=async(db:any,roomId:string,event="room_changed")=>{try{const channel=db.channel(`wordrush-room-${roomId}`,{config:{broadcast:{ack:true},private:false}});await channel.send({type:"broadcast",event:"room_changed",payload:{event}});await db.removeChannel(channel);}catch(error){console.warn("WordRush realtime notification failed",error);}};
const bank:Record<string,Array<[string,string]>>={
Random:[["PLANET","A world that orbits a star."],["GARDEN","A place where flowers and plants grow."],["BRIDGE","A structure built to cross an obstacle."],["PUZZLE","A problem that tests your thinking."],["ORANGE","A citrus fruit and a colour."],["CASTLE","A large fortified historic building."],["POCKET","A small pouch sewn into clothing."],["THUNDER","A loud sound heard during a storm."],["RAINBOW","A coloured arc seen after rain."],["JOURNEY","An act of travelling from one place to another."],["LANTERN","A portable light with a protective case."],["COMPASS","A tool used to find direction."],["FOREST","A large area covered with trees."],["ROCKET","A vehicle propelled by an engine for space travel."],["SHADOW","A dark shape made when light is blocked."],["ISLAND","Land surrounded by water."],["WINDOW","An opening in a wall fitted with glass."],["MARKET","A place where people buy and sell goods."],["POETRY","Writing that uses rhythm and expressive language."],["ANIMAL","A living organism that can move and consume food."],["GALAXY","A huge system of stars, gas and dust."],["KETTLE","A container used to boil water."],["MARBLE","A small glass ball used in games."],["SILVER","A precious grey-white metal."],["VALLEY","Low land between hills or mountains."]],
Bollywood:[["ACTOR","A performer who portrays a character in a film."],["DANCE","Rhythmic movement often featured in Hindi film songs."],["SCREEN","The surface on which a film is shown."],["DRAMA","A story performed by actors."],["MUSIC","Organised sound that accompanies film songs."],["SCENES","Individual parts that make up a film."],["SCRIPT","The written dialogue and action of a film."],["CINEMA","The art and industry of motion pictures."],["HERO","The lead male character in many film stories."],["VILLAIN","The antagonist who opposes the hero."],["ACTING","The art of portraying a character."],["SINGER","A person who performs songs."],["COMEDY","A film genre intended to make people laugh."],["ROMANCE","A story centred on love and relationships."],["TRAILER","A short preview released to promote a film."],["DIRECTOR","The person who guides a film's creative work."],["CAMERA","Equipment used to capture moving pictures."],["COSTUME","Clothing designed for a character."],["STARDOM","The status of being a famous entertainer."],["MELODY","A sequence of musical notes forming a tune."]],
Cricket:[["WICKET","The stumps and bails, or a batter's dismissal."],["BOWLER","The player who delivers the ball."],["BATTER","A player who faces deliveries."],["OVERS","Sets of six legal deliveries."],["CATCH","A ball held before it touches the ground."],["FIELD","The playing area and defensive positions."],["PITCH","The central strip where bowling takes place."],["SPIN","A bowling style that turns the ball."],["RUNS","The units scored by batters."],["BOUNDARY","The edge of the playing field."],["UMPIRE","An official who makes decisions during a match."],["INNINGS","A team's turn to bat."],["HELMET","Protective headgear worn by a batter."],["STUMP","One of the three upright wooden posts."],["APPEAL","A request asking the umpire to give a batter out."],["YORKER","A delivery aimed at the batter's feet."],["BATTING","The act of scoring runs with a bat."],["FIELDING","The team's work to stop runs and take catches."],["CAPTAIN","The player who leads the team."],["CENTURY","A score of one hundred runs by a batter."]],
Countries:[["INDIA","A country in South Asia."],["JAPAN","An island country in East Asia."],["NEPAL","A Himalayan country north of India."],["CHILE","A long country on South America's west coast."],["GHANA","A country on the Gulf of Guinea."],["SPAIN","A country on the Iberian Peninsula."],["FRANCE","A European country known for Paris."],["BRAZIL","The largest country in South America."],["EGYPT","A country known for its ancient pyramids."],["CANADA","A large country in North America."],["MEXICO","A country south of the United States."],["KENYA","An East African country known for wildlife."],["ITALY","A boot-shaped country in southern Europe."],["CHINA","A large country in East Asia."],["BHUTAN","A Himalayan kingdom east of Nepal."],["QATAR","A small peninsula country in the Gulf."],["SWEDEN","A Nordic country in northern Europe."],["GREECE","A country with many ancient islands and ruins."],["TURKEY","A country spanning Europe and Asia."],["PERU","A South American country home to Machu Picchu."]],
Fruits:[["MANGO","A tropical stone fruit."],["APPLE","A crisp fruit that grows on trees."],["GRAPE","A small fruit that grows in clusters."],["PEACH","A fuzzy stone fruit."],["LEMON","A yellow citrus fruit."],["GUAVA","A tropical fruit with fragrant flesh."],["PAPAYA","A tropical fruit with orange flesh and black seeds."],["BANANA","A long curved fruit with a yellow peel."],["CHERRY","A small red stone fruit."],["ORANGE","A round citrus fruit with juicy segments."],["PLUM","A smooth-skinned fruit with a stone."],["PEARS","Sweet fruits with a narrow top and wide base."],["MELON","A large juicy fruit with many seeds."],["KIWIS","Small fruits with fuzzy brown skin and green flesh."],["LYCHEE","A small tropical fruit with rough red skin."],["FIGS","Soft sweet fruits that grow on trees."],["DATES","Sweet fruits often dried and eaten as snacks."],["LIMES","Small green citrus fruits."],["APRICOT","A small orange fruit related to the peach."],["JACKFRUIT","A very large tropical fruit with spiky skin."]],
Food:[["PIZZA","A baked dish with a flat base and toppings."],["CURRY","A spiced dish often served with rice."],["PASTA","An Italian food made from wheat dough."],["BREAD","A baked food usually made from flour."],["DOSA","A thin fermented South Indian pancake."],["IDLI","A steamed savoury South Indian rice cake."],["PILAF","A rice dish cooked in seasoned broth."],["SOUP","A liquid dish often served warm."],["SALAD","A dish of mixed vegetables or other ingredients."],["TACOS","A Mexican dish served in folded tortillas."],["SUSHI","A Japanese dish often made with vinegared rice."],["NOODLES","Long thin strips of dough cooked in water."],["BURGER","A sandwich with a patty inside a bun."],["KEBAB","Seasoned food cooked on a skewer or grill."],["PANEER","A fresh Indian cheese used in many dishes."],["ROTI","A round flatbread common in South Asia."],["BIRYANI","A fragrant rice dish cooked with spices."],["CHUTNEY","A flavourful condiment served with meals."],["WAFFLE","A crisp cake with a square grid pattern."],["MUFFIN","A small baked cake served as a snack."]]
}

/* India-friendly everyday vocabulary, preferred before broad external suggestions. */
bank.Random.push(
["WATER","A drink everyone needs every day."],["PHONE","A device used to call and message."],["MONEY","What we use to pay for things."],["HOUSE","A place where people live."],["TABLE","Furniture used for meals or work."],["CHAIR","A seat with a back."],["SCHOOL","A place where children learn."],["TRAIN","A common way to travel between cities."],["SHOP","A place where people buy things."],["FAMILY","Parents, children and close relatives."],["FRIEND","Someone you know and trust."],["HAPPY","Feeling good and cheerful."],["LIGHT","What helps us see in the dark."],["NIGHT","The time after evening."],["LUNCH","The meal eaten around midday."],["SNACK","A small bite eaten between meals."],["PAPER","A material used for writing."],["ROAD","A path used by vehicles."],["SMILE","A happy expression on your face."],["HEART","The organ that pumps blood."],["CLOTH","Material used to make clothes."],["BOTTLE","A container used to carry water."],["FESTIVAL","A special day celebrated by many people."]
);
bank.Bollywood.push(
["MOVIE","A film watched in a cinema or at home."],["SONGS","Music tracks heard in films."],["STARS","Famous actors loved by audiences."],["LYRIC","Words written for a song."],["SCENE","One part of a film."],["STORY","The events told in a film."],["DIALOGUE","Spoken lines between characters."],["DANCE","A performance often seen in Hindi films."],["SINGER","A person who sings film songs."],["COMEDY","A film style made to make people laugh."],["ACTION","A film style with stunts and fights."],["DRAMA","An emotional story shown on screen."]
);
bank.Cricket.push(
["MATCH","A game played between two teams."],["SIXER","A hit that sends the ball over the boundary."],["FOURS","Hits that reach the boundary along the ground."],["TROPHY","A prize given to the winning team."],["BATSMAN","A player who scores runs with a bat."],["STADIUM","A large ground where cricket is played."],["CAPTAIN","The player who leads the team."],["FIELD","The ground where the match is played."]
);
bank.Countries.push(
["USA","A country in North America."],["UAE","A country in the Middle East."],["RUSSIA","A very large country across Europe and Asia."],["AUSTRALIA","A country and continent south of Asia."],["ENGLAND","A country that is part of the United Kingdom."],["IRELAND","An island country in north-western Europe."],["PAKISTAN","A country neighbouring India."],["SRILANKA","An island nation south of India."]
);
bank.Fruits.push(
["JAMUN","A seasonal purple fruit popular in India."],["AMLA","A sour green fruit also called Indian gooseberry."],["CHIKOO","A sweet brown fruit with soft grainy flesh."],["COCONUT","A fruit with a hard shell and water inside."],["MUSKMELON","A sweet summer fruit with orange or pale flesh."],["WATERMELON","A large juicy summer fruit."],["SITAPHAL","A sweet fruit also called custard apple."],["POMEGRANATE","A fruit filled with red juicy seeds."],["TAMARIND","A tangy pod used in Indian cooking."],["MOSAMBI","A sweet lime commonly found in India."]
);
bank.Food.push(
["POHA","A popular breakfast made from flattened rice."],["UPMA","A savoury breakfast made with semolina."],["THALI","A meal served with several dishes on one plate."],["SAMOSA","A fried snack with a savoury filling."],["PAKORA","A snack made by frying vegetables in batter."],["CHAPATI","A soft Indian flatbread."],["DAL","A lentil dish commonly eaten with rice or roti."],["RICE","A grain eaten daily in many Indian homes."],["KHICHDI","A comforting dish made with rice and lentils."],["PURI","A deep-fried Indian bread."],["PARATHA","A layered or stuffed Indian flatbread."],["PAVBHAJI","A Mumbai street food of bread and mashed vegetables."],["PULAO","A rice dish cooked with spices and vegetables."],["LASSI","A yoghurt-based drink."],["DHOKLA","A soft steamed Gujarati snack."],["VADA","A savoury fried snack popular in India."]
);


/* Second reviewed vocabulary tranche. Format: ANSWER|specific, player-friendly hint. */
const addWords=(genre:string,rows:string)=>{
  bank[genre].push(...rows.trim().split("\n").map(line=>{
    const [word,...hint]=line.split("|");
    return [word.trim().toUpperCase().replace(/[^A-Z]/g,""),hint.join("|").trim()] as [string,string];
  }));
};

/* Expanded reviewed bank: target 120+ playable entries per genre. */

/* Final expansion tranche to ensure every genre clears the 120-word target. */
addWords("Bollywood",`
AUDITION|A trial performance used to choose an actor or singer.
BACKDROP|A painted or built background used in a film scene.
CAMCORDER|A portable device used to record video.
CASTING|The process of selecting actors for film roles.
CHARACTER|A person portrayed in a film story.
CHOREOGRAPHER|A person who creates dance movements for a song.
CINEMATOGRAPHY|The art of filming scenes and choosing camera shots.
COSTUMER|A person responsible for costumes on a film set.
DISTRIBUTOR|A company that arranges a film's release to cinemas.
EDITING|The process of selecting and joining recorded shots.
EMOTION|A feeling shown by an actor in a scene.
FANFARE|A lot of public excitement around a star or release.
FILMMAKER|A person who makes films.
FLASHBACK|A scene that shows an earlier event in the story.
FOOTAGE|Recorded video used to make a film.
IDENTITY|Who a character or performer is in a story.
INTERVAL|A break during a cinema screening.
LIGHTING|The arrangement of lights for a film scene.
LOCATION|A real place where a film scene is shot.
LYRICIST|A person who writes the words of a song.
MANUSCRIPT|A written version of a story or screenplay.
MICROPHONE|Equipment used to record a singer or actor's voice.
NARRATION|Spoken words that explain or tell part of a story.
ORCHESTRA|A large group of musicians playing together.
PAPARAZZI|Photographers who follow celebrities to take pictures.
PERFORMER|A person who entertains an audience.
PROTAGONIST|The main character in a story.
REHEARSAL|Practice before a scene or performance is recorded.
SATIRE|Humour that criticises people or society.
SCREENING|A showing of a film to an audience.
SPOTLIGHT|A strong light directed at a performer.
STUNTMAN|A performer who carries out dangerous film actions.
SYNOPSIS|A short summary of a film's story.
TALENT|A natural ability shown by an actor or performer.
TEASER|A very short preview of an upcoming film.
VOICEOVER|A voice heard over images without the speaker appearing.
`);
addWords("Cricket",`
BACKFOOT|The rear foot used by a batter when playing a shot.
BEAMER|A dangerous full toss that reaches the batter above waist height.
BOWLINGFIGURES|The runs conceded and wickets taken by a bowler.
CREASE|A marked line near the wicket used to judge a batter's ground.
DEADBALL|A ball that is no longer in play.
DECLARATION|A captain's decision to end their team's innings.
DEEPFIELD|A fielding position near the boundary.
DRINKSBREAK|A scheduled short break for players to take refreshments.
DRS|The review system used to check an umpire's decision.
EDGE|A ball that touches the side of the bat.
ECONOMY|The average runs a bowler concedes per over.
FLIPPER|A leg-spinner's delivery that skids low off the pitch.
FOOTWORK|The movement of a batter's feet while playing a shot.
GULLY|A close catching position behind the slips.
HITWICKET|A dismissal where the batter breaks their own wicket.
INFIELD|The area of the field close to the pitch.
LEGGLANCE|A gentle shot played off the legs towards the leg side.
LEGSLIP|A close catching position on the leg side.
LONGON|A boundary fielding position on the leg side.
LONGOFF|A boundary fielding position on the off side.
MIDOFF|A fielding position near the bowler on the off side.
MIDON|A fielding position near the bowler on the leg side.
MIDWICKET|A fielding position between square leg and mid-on.
OFFDRIVE|A front-foot shot played through the off side.
OVERTHROW|An extra run allowed after a wild return throw.
PARTNERSHIP|Runs scored by two batters together before one is out.
REVERSE|A shot played with a reversed bat swing.
RUNRATE|The average number of runs scored per over.
SLEDGING|Verbal comments intended to distract an opponent.
SQUARECUT|A cut shot played square on the off side.
SWINGBOWLING|Bowling that moves the ball sideways through the air.
TAILENDER|A batter who usually bats near the end of the order.
THROWING|Sending the ball towards the wicket or a teammate.
UNDERARM|A style of delivery released with the arm below the shoulder.
WAGONWHEEL|A diagram showing the directions in which a batter scored.
`);
addWords("Countries",`
ANTIGUA|A Caribbean island that is part of Antigua and Barbuda.
BAHAMAS|An island country in the Atlantic near the Caribbean.
BARBADOS|A Caribbean island country.
BELIZE|A country on the eastern coast of Central America.
BENIN|A country in West Africa.
BOTSWANA|A landlocked country in southern Africa.
BRUNEI|A small country on the island of Borneo.
BURUNDI|A landlocked country in East Africa.
CHAD|A landlocked country in north-central Africa.
COMOROS|An island country in the Indian Ocean.
DJIBOUTI|A small country in the Horn of Africa.
DOMINICA|A Caribbean island country.
ERITREA|A country on the Red Sea coast of Africa.
ESWATINI|A small landlocked country in southern Africa.
GABON|A country on the west coast of Central Africa.
GAMBIA|A narrow country along the Gambia River in West Africa.
GUYANA|A country on the northern coast of South America.
HAITI|A Caribbean country sharing an island with the Dominican Republic.
HONDURAS|A country in Central America.
JORDAN|A country in the Middle East.
KIRIBATI|An island country in the central Pacific Ocean.
LESOTHO|A country completely surrounded by South Africa.
MALAWI|A landlocked country in southeastern Africa.
MALI|A large landlocked country in West Africa.
MAURITIUS|An island country in the Indian Ocean.
MICRONESIA|An island nation in the western Pacific.
MONACO|A tiny country on the French Riviera.
MOZAMBIQUE|A country on the southeastern coast of Africa.
NAURU|A small island country in the Pacific Ocean.
NIGER|A landlocked country in West Africa.
PALAU|An island country in the western Pacific.
PANAMA|A country linking Central and South America.
PARAGUAY|A landlocked country in South America.
RWANDA|A landlocked country in East Africa.
SAMOA|An island country in the South Pacific.
SEYCHELLES|An island country in the Indian Ocean.
SURINAME|A country on the northern coast of South America.
TOGO|A narrow country in West Africa.
TONGA|An island kingdom in the South Pacific.
TUVALU|A small island country in the Pacific Ocean.
VANUATU|An island country in the South Pacific.
YEMEN|A country at the southern end of the Arabian Peninsula.
`);
addWords("Fruits",`
ACKEE|A fruit used in the national dish of Jamaica.
AMBarella|A crisp tropical fruit also called June plum.
BAELFRUIT|A hard-shelled fruit used in refreshing summer drinks.
BARBERRY|A small tart red berry.
BIGNAY|A small dark tropical fruit used in drinks and preserves.
BLACKCURRANT|A dark berry with a strong tart flavour.
BOYSENBERRY|A large dark berry related to raspberry and blackberry.
CALAMANSI|A small citrus fruit popular in Southeast Asia.
CARAMBOLA|The fruit commonly called starfruit.
CHERIMOYA|A sweet tropical fruit with creamy flesh.
CLOUD BERRY|A golden-orange berry found in cool northern regions.
CRABAPPLE|A small tart apple often used for jelly.
DAMSON|A small dark purple variety of plum.
FEIJOA|A green oval fruit with fragrant sweet flesh.
GOJI|A small red berry often sold dried.
GRANADILLA|A sweet passion-fruit relative with a crunchy seed centre.
HUCKLEBERRY|A small dark berry similar to a blueberry.
ILAMA|A tropical fruit related to custard apple.
JABUTICABA|A dark fruit that grows directly on the trunk of a tree.
KAKI|Another name used for the persimmon fruit.
KUNDANG|A small tropical fruit related to mango.
LANGSAT|A Southeast Asian fruit with translucent segments.
MAMEY|A tropical fruit with sweet orange-red flesh.
MARIONBERRY|A dark blackberry variety developed in Oregon.
MEDLAR|A small fruit traditionally eaten after softening.
MIRACLEFRUIT|A berry that can make sour foods taste sweet.
MONSTERA|A tropical fruit with a sweet pineapple-like flavour when ripe.
NANCE|A small yellow tropical fruit.
NONI|A tropical fruit with a strong smell.
PAWPAW|A soft tropical fruit with custard-like flesh.
PITAYA|Another name for dragon fruit.
PRICKLYPEAR|The edible fruit of a cactus.
ROWANBERRY|A small orange-red berry from the rowan tree.
SUGARAPPLE|Another name for a sweet custard apple.
TAMARILLO|An egg-shaped fruit also called tree tomato.
WHITEPEACH|A peach variety with pale sweet flesh.
`);
addWords("Food",`
ADAI|A savoury South Indian pancake made with lentils and rice.
AVIAL|A Kerala dish of mixed vegetables with coconut and yoghurt.
BAGARA|A Hyderabadi style of spiced rice.
BAKARWADI|A crunchy Maharashtrian spiral snack with a spiced filling.
BHALLA|A soft lentil dumpling served in North Indian chaat.
BHUTTEKKEES|A Madhya Pradesh snack made from grated corn.
CHAKKULI|A Karnataka name for a crunchy spiral snack.
CHAKNA|A savoury snack served alongside drinks.
CHHENA|A fresh cheese used in eastern Indian sweets.
DALBAATI|A Rajasthani meal of lentils and baked wheat balls.
DABELI|A Gujarati street snack with spiced potato in a bun.
DABELIPAV|A bun filled with sweet and spicy potato mixture.
GATTA|Gram-flour dumplings cooked in a spiced yoghurt curry.
GUNPOWDER|A spicy South Indian lentil and chilli condiment.
HANDI|A deep cooking pot used for slow-cooked dishes.
JHALMURI|A spicy Bengali snack made with puffed rice.
KACHUMBER|An Indian salad of chopped vegetables.
KALAKAND|A soft milk-based Indian sweet.
KANDAPOHA|Flattened rice cooked with onion and spices.
KARANJI|A crisp festive pastry with a sweet filling.
KOLHAPURI|A spicy style of food associated with Kolhapur.
KOSAMBARI|A South Indian salad made with lentils and vegetables.
KULCHA|A soft leavened flatbread.
LITTI|A baked wheat ball traditionally served in Bihar.
MAKAIROTI|A flatbread made from corn flour.
MALAIKOFTA|Fried vegetable or paneer dumplings in a creamy curry.
MANGORICE|A South Indian rice dish flavoured with raw mango.
METHITHEPLA|A Gujarati flatbread flavoured with fenugreek.
MIRCHIBAJJI|A chilli fritter popular as a tea-time snack.
MOTHICHOOR|A fine-grained Indian sweet made from tiny fried droplets.
NANKHATAI|A crumbly Indian shortbread biscuit.
NEERDOSA|A thin soft dosa made from a watery rice batter.
ONIONPAKORA|Onion slices coated in gram-flour batter and fried.
PESARAPAPPU|The Telugu name for split green gram.
PITHLA|A Maharashtrian gram-flour curry often eaten with bhakri.
RAGIDOSAI|A South Indian pancake made with finger millet.
SAAG|A dish made from leafy green vegetables.
SANDESH|A Bengali sweet made from fresh cheese.
SARSONKASAAG|A Punjabi dish made from mustard greens.
SHEV|A crunchy gram-flour snack used in Indian chaat.
SHRIKHAND|A sweet thick yoghurt dessert.
SOLKADHI|A Konkan drink made with kokum and coconut milk.
TALIPITH|A savoury Maharashtrian multigrain flatbread.
UNDIYUM|A Gujarati mixed-vegetable dish traditionally cooked in winter.
`);


/* Additional distinct entries for the three categories still below target. */
addWords("Bollywood",`
ARTIST|A performer or creative professional in the film industry.
BACKGROUND|The setting or people visible behind the main action.
BANNER|A large sign used to promote a film.
BIOGRAPHICAL|Describes a film based on someone's real life.
CAMERAMAN|A person who operates a camera during filming.
CARAVAN|A mobile room used by actors on a film set.
CHOREOGRAPHY|The planned movements performed during a dance.
COLLECTION|The total money earned by a film at the box office.
DISTRIBUTION|The process of making a film available to cinemas.
ENACTMENT|The performance of a scene or story by actors.
ENTERTAINER|A person who performs for an audience.
FILMOGRAPHY|A list of films made by an actor or director.
IMPROVISE|To perform or speak without a prepared script.
INTERMISSION|A short break during a film screening.
LEADROLE|The main part played by an actor in a film.
LYRICIST|A writer who creates the words of a song.
MUSICAL|A film that includes songs as a major part of its story.
NARRATOR|A voice or person who tells the story.
ONLOCATION|Filming at a real place rather than a studio.
PRODUCTION|The process of making a film.
RECORDING|Capturing sound or music for a film.
REVIEWER|A person who writes an opinion about a film.
SCENARIO|The outline of events and situations in a story.
STORYLINE|The sequence of events that makes up a film's plot.
TECHNICIAN|A skilled worker who handles film equipment.
`);
addWords("Cricket",`
BACKSPIN|A rotation that makes the ball spin backwards.
BATTINGORDER|The planned sequence in which players come out to bat.
BOWLINGEND|The end of the pitch from which a bowler delivers.
BOWLINGCREASE|The line that marks the bowler's delivery area.
DEEPPOINT|A boundary fielding position on the off side.
DEEPSQUARE|A boundary fielding position near square leg.
DRINKS|A scheduled break when players can take refreshments.
EXTRACOVER|A fielding position between cover and mid-off.
FIELDINGCAPTAIN|The captain who sets the field while the other team bats.
FLIGHTED|Describes a spin delivery sent high through the air.
FOOTMARKS|Rough patches on the pitch created by players' feet.
HALFVOLLEY|A delivery that bounces close to the batter's feet.
INSWING|Movement of the ball through the air towards the batter.
LEGUMPIRE|The official standing near square leg.
LOWERORDER|The batters who usually come later in the innings.
OFFCUTTER|A slower ball that cuts away after pitching.
OUTFIELD|The area of the ground beyond the inner fielding circle.
PITCHMAP|A chart showing where a bowler's deliveries land.
REVERSESWEEP|A sweep shot played with the bat turned around.
SHORTLEG|A close catching position on the leg side.
SLOWERBALL|A delivery bowled more slowly to deceive the batter.
STRAIGHTDRIVE|A shot hit straight back past the bowler.
SWEEPERS|Fielders placed near the boundary to stop shots.
TOPEDGE|A ball that hits the upper edge of the bat.
WICKETMAIDEN|An over in which a bowler takes a wicket and concedes no runs.
`);
addWords("Fruits",`
ABIU|A tropical fruit with translucent sweet flesh.
ARAZA|A small citrus-like fruit from the Amazon region.
BAELWOOD|A common name sometimes used for the bael tree fruit.
BARBADINE|A large tropical passion-fruit relative.
BAYBERRY|A small waxy fruit that grows on bay trees.
CEMPEDAK|A tropical fruit related to jackfruit.
CHAMPEDAK|An alternate spelling of cempedak.
CHAYOTE|A mild green fruit commonly cooked as a vegetable.
CUPUACU|An Amazonian fruit related to cacao.
GAC|A Southeast Asian fruit with bright red outer skin.
GENIP|A small tropical fruit with a juicy seed covering.
GOVERNORSPLUM|A tropical fruit also known as batoko plum.
JATOBÁ|A tropical fruit from a South American tree.
KABOSU|A Japanese citrus fruit used for its sour juice.
KEIAPPLE|A small yellow fruit from southern Africa.
LULO|A citrusy tropical fruit popular in parts of South America.
MARULA|An African fruit used in juices and preserves.
PEPINO|A sweet melon-like fruit also called pepino melon.
PITANGA|A ribbed red fruit also known as Surinam cherry.
SALMONBERRY|A soft orange-red berry native to the Pacific coast.
`);

addWords("Random",`
ALARM|A sound or signal that warns you or wakes you up.
BASKET|A container used to carry shopping or clothes.
BEDROOM|The room where people sleep.
BLANKET|A warm covering used on a bed.
CALENDAR|A chart that shows days, weeks and months.
CAMERA|A device used to take photographs.
CANDLE|A stick of wax with a wick that gives light.
CARPET|A thick floor covering.
CEILING|The inside upper surface of a room.
CURTAIN|A piece of cloth hung over a window.
DINNER|The main evening meal.
DOOR|A movable panel used to enter or leave a room.
DRAWER|A sliding storage compartment in a desk or cupboard.
EARRING|Jewellery worn on the ear.
ENGINE|A machine that produces power to move a vehicle.
ENVELOPE|A paper cover used to send a letter.
FINGER|One of the digits on your hand.
FLOWER|The colourful part of a plant that may become fruit.
FRIDGE|An appliance used to keep food cold.
GARAGE|A building or space where a vehicle is kept.
GASSTOVE|A kitchen appliance used for cooking with gas.
GATE|A movable barrier at an entrance.
GLASSES|Items worn in front of the eyes to help vision.
GUITAR|A musical instrument with strings.
HOSPITAL|A place where sick or injured people receive treatment.
KITCHEN|The room where food is prepared.
LADDER|A set of steps used for climbing.
LIBRARY|A place where people borrow or read books.
LOCKER|A small secure cupboard for personal belongings.
LUGGAGE|Bags and cases taken on a journey.
MACHINE|A device with moving parts that performs work.
MAGAZINE|A printed publication released regularly.
MEDAL|A small award given for achievement.
MOBILE|A handheld device used for calls and apps.
NAPKIN|A small cloth or paper used during meals.
NEIGHBOUR|A person who lives nearby.
NOTEBOOK|A book of blank or lined pages for writing.
NUMBER|A mathematical symbol or value used for counting.
PENCIL|A writing tool that can be erased.
PILOT|A person trained to fly an aircraft.
PILLOW|A soft cushion used to support your head in bed.
PRINTER|A machine that puts digital documents onto paper.
PURSE|A small bag used to carry money and cards.
RECEIPT|A written proof that a payment was made.
REMOTE|A handheld device used to control a television.
SANDALS|Open footwear often worn in warm weather.
SCOOTER|A small two-wheeled vehicle popular for city travel.
SHELF|A flat surface used to store or display things.
SOCKET|A wall fitting where an electrical plug is connected.
STAIRCASE|A set of steps connecting different floors.
SUITCASE|A case used to pack clothes for travel.
TELEPHONE|A device used to speak to someone far away.
TELEVISION|A screen used to watch programmes and films.
TOOTHBRUSH|A small brush used to clean your teeth.
TOOTHPASTE|A paste used with a brush to clean teeth.
TRAFFIC|Vehicles moving along a road.
VEHICLE|A machine used to transport people or goods.
WASHING|The act of cleaning clothes or other items with water.
WEDDING|A ceremony celebrating a marriage.
WEEKEND|Saturday and Sunday for many working people.
YESTERDAY|The day before today.
`);
addWords("Bollywood",`
ACTORS|People who perform characters in films.
ACTRESS|A woman who performs a role in a film.
AWARD|A prize given for excellent work or performance.
BIOPIC|A film based on the life of a real person.
CAMERO|A device used to record scenes in a film.
CAMEO|A short appearance by a well-known performer.
CENSOR|An official who reviews films before public release.
CINEMAS|Places where people watch films on a large screen.
CLIMAX|The most exciting or decisive part of a story.
DIALOGUE|The spoken lines between characters in a film.
DIRECTOR|The person who guides the making of a film.
DUBBING|Recording dialogue again, often in another language.
EXTRAS|Background performers in a film scene.
FANBASE|The group of people who support a star.
FESTIVAL|An event that celebrates films or filmmakers.
FLASHBACK|A scene showing something that happened earlier.
GENRE|A category such as comedy, action or romance.
HEROINE|The leading female character in a film.
HITSONG|A song that becomes very popular.
LYRICS|The words sung in a song.
MAKEUP|Cosmetics used to prepare an actor for a role.
MATINEE|An afternoon screening of a film.
MONTAGE|A sequence of short shots edited together.
MUSICIAN|A person who creates or performs music.
PLAYBACK|A recorded song used while an actor lip-syncs.
PREMIERE|The first public screening of a new film.
PRODUCER|A person who organises and finances a film.
PROMOTION|Publicity used to create interest in a film.
RELEASE|The public launch of a new film.
REMAKE|A new version of a film made earlier.
SCREENPLAY|The written story and action prepared for filming.
SEQUEL|A film that continues the story of an earlier film.
SOUNDTRACK|The music and songs associated with a film.
SUPERSTAR|An entertainer with very widespread fame.
SUPPORTING|A role that is important but not the lead.
THEATRE|A venue where films or stage performances are shown.
TRAILER|A short preview used to promote a film.
VILLAIN|The character who opposes the hero.
`);
addWords("Cricket",`
AGGRESSIVE|Describes attacking play that aims to score quickly.
APPEAL|A request to the umpire to give a batter out.
BATTING|The act of scoring runs with a bat.
BOWLING|The act of delivering the ball to the batter.
BOWLER|The player who delivers the ball.
CAPTAIN|The player who leads the team.
COVERDRIVE|An elegant attacking shot played through the cover area.
DELIVERY|One ball bowled towards the batter.
DUCK|A batter's score of zero.
EXTRAS|Runs added that are not credited to a batter.
FIELDERS|Players who try to stop runs and take catches.
FOLLOWON|A rule that may make a team bat again immediately.
FREEHIT|A delivery on which most dismissal types do not apply.
FULLTOSS|A ball that reaches the batter without bouncing.
GOOGLY|A deceptive leg-spinner's delivery that turns the other way.
HALFCENTURY|A score of fifty runs by a batter.
HATTRICK|Three wickets taken in three consecutive deliveries.
INSWINGER|A delivery that curves in towards the batter.
LEGSPIN|A bowling style that turns the ball from leg to off.
MAIDEN|An over in which no runs are conceded from the bat or extras.
NIGHTWATCHMAN|A lower-order batter sent in late to protect a specialist batter.
NONSTRIKER|The batter standing at the bowler's end.
OFFSPIN|A bowling style that turns the ball from off to leg for a right-handed batter.
OUTSWINGER|A delivery that curves away from the batter.
POWERPLAY|Overs with special fielding restrictions.
RUNOUT|A dismissal when the fielding side breaks the wicket before a batter is safe.
SCOREBOARD|A display showing runs, wickets and overs.
SLIP|A close catching position beside the wicketkeeper.
SQUARELEG|A fielding position on the leg side near the batter.
SWEEP|A shot played low to a spin delivery.
THIRDMAN|A fielding position behind the batter on the off side.
THROW|The act of sending the ball back towards the stumps.
UMPIRES|Officials who make decisions during a cricket match.
WICKETKEEPER|The player who stands behind the stumps to catch the ball.
`);
addWords("Countries",`
ALBANIA|A country in southeastern Europe.
ALGERIA|The largest country in Africa by area.
ANDORRA|A small country in the Pyrenees mountains.
ANGOLA|A country on the southwestern coast of Africa.
ARMENIA|A country in the South Caucasus.
AUSTRIA|A European country whose capital is Vienna.
AZERBAIJAN|A country in the South Caucasus beside the Caspian Sea.
BELGIUM|A European country known for Brussels and chocolates.
BOLIVIA|A landlocked country in South America.
BULGARIA|A country in southeastern Europe.
CAMBODIA|A Southeast Asian country known for Angkor Wat.
CAMEROON|A country in Central Africa.
CROATIA|A European country with a long Adriatic coastline.
CUBA|An island country in the Caribbean.
CYPRUS|An island country in the eastern Mediterranean.
ECUADOR|A South American country named after the equator.
ESTONIA|A Baltic country in northern Europe.
FINLAND|A Nordic country known for its lakes and forests.
GEORGIA|A country in the Caucasus region.
HUNGARY|A landlocked country in Central Europe.
ICELAND|A Nordic island country known for volcanoes.
IRAN|A country in western Asia.
IRAQ|A country in western Asia between Iran and Jordan.
ISRAEL|A country on the eastern Mediterranean coast.
KAZAKHSTAN|A large landlocked country in Central Asia.
LAOS|A landlocked country in Southeast Asia.
LATVIA|A Baltic country whose capital is Riga.
LEBANON|A country on the eastern Mediterranean coast.
LIBYA|A North African country on the Mediterranean.
LITHUANIA|A Baltic country south of Latvia.
LUXEMBOURG|A small landlocked country in western Europe.
MADAGASCAR|A large island country off the coast of Africa.
MONGOLIA|A landlocked country between Russia and China.
NAMIBIA|A country in southwestern Africa.
PAKISTAN|India's neighbouring country to the west.
ROMANIA|A country in southeastern Europe.
SENEGAL|A country on the western coast of Africa.
SERBIA|A landlocked country in the Balkans.
SLOVAKIA|A landlocked country in Central Europe.
SLOVENIA|A European country between Italy and Croatia.
SOMALIA|A country on the Horn of Africa.
SUDAN|A country in northeastern Africa.
TUNISIA|A North African country on the Mediterranean.
UGANDA|An East African country near Lake Victoria.
URUGUAY|A South American country between Brazil and Argentina.
UZBEKISTAN|A landlocked country in Central Asia.
VENEZUELA|A country on the northern coast of South America.
ZAMBIA|A landlocked country in southern Africa.
ZIMBABWE|A landlocked country in southern Africa.
`);
addWords("Fruits",`
ACEROLA|A small red tropical fruit rich in vitamin C.
AVOCADO|A creamy green fruit often used in toast and salads.
BILBERRY|A small dark berry related to the blueberry.
BREADFRUIT|A large tropical fruit often cooked like a vegetable.
CANTALOUPE|A sweet orange-fleshed type of melon.
CLEMENTINE|A small easy-to-peel citrus fruit.
CRANBERRY|A tart red berry often used in juice.
CURRANT|A tiny berry that may be red or black.
DATEPLUM|A fruit related to persimmon.
DURIAN|A large tropical fruit famous for its strong smell.
ELDERBERRY|A small dark berry used in cooked foods and drinks.
GOOSEBERRY|A tart round fruit; amla is the Indian variety.
HONEYDEW|A melon with pale green sweet flesh.
JACKFRUIT|A very large tropical fruit with spiky skin.
JUNEBERRY|A small sweet fruit also called serviceberry.
KIWIFRUIT|A brown fuzzy fruit with green flesh and tiny seeds.
KUMQUAT|A tiny citrus fruit that can be eaten with its peel.
LOQUAT|A small orange fruit with smooth shiny skin.
MANDARIN|A small sweet citrus fruit that is easy to peel.
MANGOSTEEN|A tropical fruit with thick purple skin and white segments.
NECTARINE|A smooth-skinned fruit similar to a peach.
OLALLIEBERRY|A dark berry developed from blackberry relatives.
PERSIMMON|An orange fruit that becomes sweet when ripe.
PLANTAIN|A starchy banana variety usually cooked before eating.
POMELO|A very large citrus fruit with thick rind.
QUINCE|A fragrant yellow fruit usually cooked before eating.
RAMBUTAN|A tropical fruit with a hairy red outer skin.
SALAK|A tropical fruit also known as snake fruit.
SANTOL|A tropical fruit with a soft, tangy pulp.
SAPODILLA|The fruit also commonly called chikoo.
SOURSOP|A tropical fruit with soft white tangy flesh.
TANGERINE|A small orange citrus fruit.
UGLIFRUIT|A large citrus fruit related to grapefruit.
YOUNGBERRY|A dark berry developed from blackberry and raspberry relatives.
`);
addWords("Food",`
ACHAR|An Indian pickle served as a tangy side dish.
ALOO|The Hindi word commonly used for potato.
ALOO PARATHA|A flatbread stuffed with spiced potato.
BAJRA ROTI|A flatbread made from pearl millet flour.
BASUNDI|A thick sweet milk dessert popular in western India.
BIRYANI|A fragrant rice dish cooked with spices.
BISCUIT|A baked snack commonly served with tea.
BISIBELEBATH|A Karnataka rice dish made with lentils and spices.
BONDAS|Deep-fried snacks with a savoury filling.
BUTTERMILK|A cooling yoghurt-based drink often served with meals.
CHAKLI|A crunchy spiral-shaped Indian snack.
CHANA|Chickpeas used in many Indian dishes.
CHANA MASALA|A spicy chickpea curry.
CHUTNEY|A condiment made with herbs, fruit or spices.
COCONUTRICE|A South Indian rice dish flavoured with coconut.
DALMA|An Odia dish made with lentils and vegetables.
DOSA|A thin fermented South Indian pancake.
FALOODA|A chilled dessert drink with vermicelli and sweet toppings.
FIRNI|A chilled rice pudding flavoured with cardamom.
GHEVAR|A disc-shaped Rajasthani sweet.
GOBI|The Hindi name commonly used for cauliflower.
GOBI MANCHURIAN|An Indo-Chinese dish made with cauliflower florets.
IDLI|A soft steamed South Indian rice cake.
JALEBI|A spiral sweet soaked in sugar syrup.
KADHI|A yoghurt-based curry often thickened with gram flour.
KANDA POHA|A Maharashtrian breakfast made with flattened rice and onion.
KULFI|A dense Indian frozen milk dessert.
LEMONRICE|A South Indian rice dish flavoured with lemon.
MAKHKHAN|Butter, often served with bread or paratha.
MALPUA|A sweet fried pancake served during festivals.
MEDUVADA|A savoury South Indian fried lentil doughnut.
PANEER|A fresh Indian cheese used in many curries.
PANEERTIKKA|Marinated paneer pieces cooked in a tandoor or grill.
PANIYARAM|A South Indian snack cooked in a special moulded pan.
PAPDI|Small crisp wafers used in Indian chaat.
PAYASAM|A South Indian sweet pudding.
PESARATTU|An Andhra pancake made from green gram.
RAGIMUDDE|A Karnataka dish made from finger millet flour.
SABUDANA|Tapioca pearls used in fasting dishes and snacks.
SABUDANAKHICHDI|A popular fasting dish made with tapioca pearls.
SEV|Thin crunchy strands made from gram-flour dough.
SHEERA|A sweet semolina pudding.
THEPLA|A Gujarati spiced flatbread.
TOMATOSOUP|A soup made mainly from tomatoes.
VEGPULAO|A rice dish cooked with vegetables and spices.
`);

addWords("Random",`
BAG|Something used to carry books, shopping or personal items.
CLOCK|A device that shows the time.
WALLET|A small case used to keep cash and cards.
KEYS|Small metal objects used to open locks.
FAN|An electric appliance that moves air around a room.
SOAP|A product used with water to wash your hands.
TOWEL|A piece of cloth used to dry yourself.
PILLOW|A soft support for your head while sleeping.
MIRROR|A glass surface in which you can see your reflection.
BRUSH|A tool used to tidy hair or clean teeth.
COMB|A tool with teeth used to arrange your hair.
SHOES|Footwear worn outside the house.
SHIRT|A piece of clothing worn on the upper body.
PANTS|Clothing that covers both legs.
GLASS|A drinking vessel often used for water.
PLATE|A flat dish used to serve food.
SPOON|A utensil used for eating or serving.
KNIFE|A kitchen tool with a sharp edge.
MILK|A common white drink used in tea and coffee.
SUGAR|A sweet ingredient added to tea and desserts.
COFFEE|A popular hot drink made from roasted beans.
TEA|A hot drink commonly made with milk in India.
TICKET|A pass that allows entry or travel.
BIRTHDAY|The anniversary of the day someone was born.
HOLIDAY|A day when people take a break from work or school.
OFFICE|A place where many people go to work.
COMPUTER|An electronic device used for work and study.
LAPTOP|A portable computer that folds shut.
INTERNET|A global network used to access websites and apps.
CHARGER|A device used to supply power to a phone.
TRAFFIC|Many vehicles sharing a busy road.
DOCTOR|A person trained to treat sick people.
NURSE|A healthcare worker who cares for patients.
MEDICINE|Something taken to treat or prevent illness.
PARKING|A place or space where vehicles are left.
DELIVERY|Bringing an order or parcel to someone's home.
COURIER|A service that carries parcels from one place to another.
VEGETABLE|A plant or part of a plant eaten as food.
GROCERY|Food and household items bought for daily use.
UMBRELLA|An item opened above your head to keep off rain.
RAINCOAT|A coat designed to keep you dry in wet weather.
`);
addWords("Bollywood",`
ACTRESS|A woman who performs a role in a film.
FILM|A story recorded and shown as moving pictures.
HEROINE|The leading female character in a film.
POSTER|A printed picture used to promote a movie.
PREMIERE|The first public screening of a new film.
AUDIENCE|People watching a film or performance.
CINEMAS|Places where people go to watch films.
BOXOFFICE|The ticket sales and revenue of a film.
BLOCKBUSTER|A film that becomes a major commercial hit.
SUPERSTAR|An actor with very widespread fame.
PLAYBACK|Singing recorded for an actor to lip-sync on screen.
CHOREO|Short name often used for a dance routine.
COSTUMES|Clothes selected for actors in a film.
MAKEUP|Products used to change an actor's appearance.
PRODUCER|A person who arranges the making and financing of a film.
WRITER|A person who creates the film's story or dialogue.
REMAKE|A new version of a film already made before.
SEQUEL|A film that continues the story of an earlier one.
ALBUM|A collection of songs released together.
MUSICIAN|A person who creates or performs music.
DIALOGUES|The spoken lines in a film.
VILLAIN|The character who creates conflict for the hero.
SUPPORTING|A role that is important but not the lead.
ROMANCE|A story focused on love and relationships.
THRILLER|A film designed to create suspense and excitement.
BIOPIC|A film based on a real person's life.
BIOGRAPHY|The story of a real person's life.
FANCLUB|A group of people who admire a star.
DUBBING|Replacing dialogue with a recording in another language.
SUBTITLE|Written translation shown at the bottom of a film.
`);
addWords("Cricket",`
BAT|The wooden equipment used by a batter to hit the ball.
BALL|The object bowled towards the batter.
RUN|A unit scored by the batting side.
SCORE|The total runs made by a player or team.
OPENER|One of the first two batters in an innings.
BOWLING|The act of delivering the ball towards the batter.
BATSMAN|A player whose role is to score runs with the bat.
BATTER|The player facing the bowler.
WICKETKEEPER|The player standing behind the stumps to catch the ball.
ALLROUNDER|A player who contributes with both bat and ball.
FASTBOWLER|A bowler who relies mainly on speed.
SPINNER|A bowler who turns the ball off the pitch.
HELMET|Protective headgear worn by a batter.
GLOVES|Protective hand coverings used while batting or keeping.
PADS|Protective guards worn on a batter's legs.
BOUNDARY|The edge of the field or a shot that reaches it.
SIX|A hit that clears the boundary without bouncing.
FOUR|A shot that reaches the boundary after bouncing.
NO BALL|An illegal delivery that gives the batting side an extra run.
WIDE|A delivery too far from the batter to play normally.
RUNOUT|A dismissal when the fielding side breaks the stumps before a batter makes their ground.
LBW|A dismissal when the ball hits the batter's leg in front of the stumps under the rules.
POWERPLAY|Overs with special fielding restrictions.
TOSS|The coin flip that decides who bats or bowls first.
INNINGS|A team's turn to bat.
TARGET|The runs a team must score to win.
CHASE|Trying to reach the target set by the other team.
DUCK|A batter getting out without scoring a run.
CENTURY|A score of one hundred runs by a batter.
HALFCENTURY|A score of fifty runs by a batter.
HAT TRICK|Taking three wickets in three consecutive deliveries.
YORKER|A delivery aimed at the batter's feet.
BOUNCER|A short delivery that rises towards the batter.
CATCH|A ball held by a fielder before it touches the ground.
UMPIRE|An official who makes decisions during the match.
THIRDMAN|A fielding position behind the batter on the off side.
COVERDRIVE|A stylish attacking shot played through the cover region.
PULLSHOT|A shot played to a short ball on the batter's leg side.
SWEEP|A shot played by bending low and hitting a spin delivery.
`);
addWords("Countries",`
AFGHANISTAN|A country to the west of Pakistan.
BANGLADESH|A country to the east of India.
MALDIVES|An island country in the Indian Ocean.
SINGAPORE|A city-state and travel destination in Southeast Asia.
THAILAND|A Southeast Asian country popular with Indian tourists.
MALAYSIA|A Southeast Asian country with Kuala Lumpur as its capital.
INDONESIA|An island nation in Southeast Asia.
GERMANY|A European country known for Berlin.
PORTUGAL|A European country on the Atlantic coast.
NETHERLANDS|A European country known for canals and windmills.
SWITZERLAND|A European country known for the Alps.
NEWZEALAND|An island country southeast of Australia.
SOUTHAFRICA|A country at the southern end of Africa.
NIGERIA|A populous country in West Africa.
MOROCCO|A country in North Africa.
SAUDIARABIA|A country in the Arabian Peninsula.
OMAN|A country on the southeastern coast of the Arabian Peninsula.
KUWAIT|A country at the northern end of the Persian Gulf.
BAHRAIN|An island country in the Persian Gulf.
MYANMAR|A country that shares a border with India.
UKRAINE|A country in Eastern Europe.
POLAND|A country in Central Europe.
NORWAY|A Nordic country known for its fjords.
DENMARK|A Nordic country with Copenhagen as its capital.
ARGENTINA|A South American country known for football.
COLOMBIA|A country in the north of South America.
JAMAICA|An island country in the Caribbean.
FIJI|An island country in the South Pacific.
TANZANIA|An East African country with Mount Kilimanjaro.
ETHIOPIA|A country in the Horn of Africa.
`);
addWords("Fruits",`
GUAVA|A fragrant fruit with many small seeds inside.
PAPAYA|A tropical fruit with orange flesh and black seeds.
PINEAPPLE|A tropical fruit with a spiky outer skin.
GRAPEFRUIT|A large citrus fruit with a tangy taste.
STRAWBERRY|A red fruit with tiny seeds on its outer surface.
BLUEBERRY|A small blue-purple berry.
BLACKBERRY|A dark juicy berry made of many tiny sections.
RASPBERRY|A soft red berry with a hollow centre.
PEAR|A sweet fruit that is wider at the bottom.
PLUM|A smooth-skinned fruit with a hard stone inside.
PEACH|A soft fruit with fuzzy skin and a stone.
APRICOT|A small orange fruit related to the peach.
FIG|A soft fruit with many tiny seeds.
LYCHEE|A juicy fruit with rough red skin and a large seed.
LONGAN|A small round fruit related to lychee.
DRAGONFRUIT|A bright fruit with white or red flesh and tiny black seeds.
PASSIONFRUIT|A fragrant fruit with a seedy, tangy centre.
STARFRUIT|A fruit that looks like a star when sliced.
WOODAPPLE|A hard-shelled fruit with a fragrant brown pulp.
BAEL|A hard-shelled fruit often used in summer drinks.
CUSTARDAPPLE|A sweet fruit with creamy flesh and large black seeds.
SWEETLIME|A mild, sweet citrus fruit also called mosambi.
GOOSEBERRY|A small tart fruit; the Indian variety is called amla.
KOKUM|A sour fruit used in coastal Indian drinks and curries.
KARONDA|A small tart berry used in Indian pickles.
BER|A small sweet-tart fruit also called Indian jujube.
MULBERRY|A long berry that may be red, purple or black.
OLIVE|A small fruit commonly used to make oil.
DATE|A sweet fruit often eaten dried.
JACKFRUIT|A very large fruit with spiky skin and fleshy bulbs.
`);
addWords("Food",`
MISAL|A spicy Maharashtrian curry usually served with farsan.
VADA PAV|A Mumbai street-food snack with a potato fritter in a bun.
PAV|A soft bread roll commonly served with bhaji.
BHAJI|A spiced vegetable dish often eaten with pav.
MISALPAV|A Maharashtrian breakfast of spicy sprouts curry and bread.
PANI PURI|A street snack filled with flavoured water and stuffing.
BHEL|A crunchy Indian snack made with puffed rice.
SEVPURI|A chaat topped with sev, chutneys and vegetables.
DAHI PURI|A chaat filled with yoghurt and sweet and spicy chutneys.
KACHORI|A flaky fried snack with a savoury filling.
JALEBI|A spiral-shaped sweet soaked in sugar syrup.
GULABJAMUN|A soft milk-solid sweet soaked in sugar syrup.
RASGULLA|A soft spongy sweet served in sugar syrup.
MODAK|A sweet dumpling especially associated with Ganesh festivals.
PURANPOLI|A sweet flatbread filled with lentils and jaggery.
SHRIKHAND|A thick sweet dish made from strained yoghurt.
KHEER|A sweet pudding commonly made with rice and milk.
HALWA|A soft sweet dish made in many Indian styles.
LADDOO|A round Indian sweet served at celebrations.
IDYAPPAM|A South Indian steamed dish made from rice noodles.
APPAM|A soft-centred fermented rice pancake.
UTTAPAM|A thick South Indian pancake topped with vegetables.
SAMBHAR|A lentil and vegetable stew served with South Indian meals.
RASAM|A thin, tangy South Indian soup-like dish.
PONGAL|A South Indian rice and lentil dish.
THEPLA|A Gujarati spiced flatbread.
HANDVO|A savoury Gujarati cake made with lentils and vegetables.
FARSAN|A broad name for savoury Gujarati snacks.
KULCHA|A soft leavened flatbread often served with chole.
CHHOLE|A spicy chickpea curry often served with bhature.
BHATURE|A large puffed fried bread served with chole.
RAITA|A yoghurt side dish mixed with vegetables or spices.
PICKLE|A preserved, tangy side served with meals.
PAPAD|A thin crisp wafer served with Indian meals.
MURUKKU|A crunchy South Indian spiral-shaped snack.
`);

const hash=async(s:string)=>{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")};
const remoteBankCache=new Map<string,{expires:number;words:Array<[string,string]>}>();
const dictionaryValidityCache=new Map<string,boolean>();
const genreEvidence:Record<string,RegExp>={
  Bollywood:/\b(film|films|cinema|movie|movies|actor|actress|screen|screenplay|soundtrack|playback singer|hindi cinema|indian cinema|director|producer)\b/i,
  Cricket:/\b(cricket|wicket|innings|inning|batsman|batter|bowler|bowling|batting|fielder|over|run rate|crease|stumps)\b/i,
  Fruits:/\b(fruit|berry|berries|citrus|drupe|pome|tropical fruit|edible fruit)\b/i,
  Food:/\b(food|dish|meal|cuisine|edible|cookery|cooking|dessert|ingredient|baked|bread|sauce|beverage)\b/i
};
const fetchJson=async(url:string,timeoutMs=5000)=>{
  const response=await fetch(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(timeoutMs)});
  if(!response.ok)throw new Error("Word source returned HTTP "+response.status);
  return await response.json();
};
const dictionaryValid=async(word:string)=>{
  const key=word.toLowerCase();
  if(dictionaryValidityCache.has(key))return dictionaryValidityCache.get(key)!;
  try{
    const entries=await fetchJson("https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(key),2500);
    const valid=Array.isArray(entries)&&entries.some((entry:any)=>(entry.meanings||[]).some((meaning:any)=>(meaning.definitions||[]).some((definition:any)=>String(definition.definition||"").trim())));
    dictionaryValidityCache.set(key,valid);
    return valid;
  }catch{
    dictionaryValidityCache.set(key,false);
    return false;
  }
};
const fetchGenreBank=async(g:string):Promise<Array<[string,string]>>=>{
  const cached=remoteBankCache.get(g);
  if(cached&&cached.expires>Date.now())return cached.words;
  let words:Array<[string,string]>=[];
  try{
    if(g==="Countries"){
      const data=await fetchJson("https://restcountries.com/v3.1/all?fields=name,region,subregion");
      words=(Array.isArray(data)?data:[]).map((country:any)=>{
        const word=String(country.name?.common||"").toUpperCase().replace(/[^A-Z]/g,"");
        const area=String(country.subregion||country.region||"").trim();
        return [word,area?"A country in "+area+".":"A country recognised around the world."] as [string,string];
      });
    }else{
      const params:Record<string,string>={
        Random:"sp=?????&md=dpd",
        Bollywood:"ml=film&topics=bollywood+hindi+cinema&md=dpd",
        Cricket:"ml=cricket&topics=cricket+sports&md=dpd",
        Fruits:"rel_spc=fruit&topics=food&md=dpd",
        Food:"rel_spc=food&topics=cooking+cuisine&md=dpd"
      };
      const query=params[g]||params.Random;
      const data=await fetchJson("https://api.datamuse.com/words?"+query+"&max=1000");
      const evidence=genreEvidence[g];
      words=(Array.isArray(data)?data:[]).flatMap((item:any)=>{
        const word=String(item.word||"").toUpperCase().replace(/[^A-Z]/g,"");
        const defs=(item.defs||[]).map((definition:string)=>String(definition).split("\t").slice(1).join("\t").trim()).filter(Boolean);
        const hint=defs.find((definition:string)=>!evidence||evidence.test(definition))||"";
        return hint?[[word,hint] as [string,string]]:[];
      });
    }
  }catch{
    // Keep the curated bank available if a public word API is temporarily unavailable.
  }
  const cleanMap=new Map<string,string>();
  for(const [rawWord,rawHint] of words){
    const word=String(rawWord||"").toUpperCase().replace(/[^A-Z]/g,"");
    const hint=String(rawHint||"").trim();
    if(word.length<3||word.length>18||!/^[A-Z]+$/.test(word)||!hint)continue;
    if(hint.toUpperCase().split(/[^A-Z]+/).includes(word))continue;
    if(!cleanMap.has(word))cleanMap.set(word,hint);
  }
  const clean=[...cleanMap.entries()];
  if(clean.length)remoteBankCache.set(g,{expires:Date.now()+6*60*60*1000,words:clean});
  return clean;
};

/* Familiar Indian-market words are sampled before the long-tail vocabulary. */
const priorityBank:Record<string,Array<[string,string]>>={
Random:[["WATER","A drink everyone needs every day."],["PHONE","A device used to call and message."],["MONEY","What we use to pay for things."],["HOUSE","A place where people live."],["SCHOOL","A place where children learn."],["TRAIN","A common way to travel between cities."],["FAMILY","Parents, children and close relatives."],["FRIEND","Someone you know and trust."],["LUNCH","The meal eaten around midday."],["SNACK","A small bite eaten between meals."],["BOTTLE","A container used to carry water."],["MARKET","A place to buy daily needs."],["CHARGER","A device used to supply power to a phone."],["UMBRELLA","An item opened above your head to keep off rain."],["DELIVERY","Bringing an order or parcel to someone's home."],["WALLET","A small case used to keep cash and cards."],["FRIDGE","An appliance used to keep food cold."],["KITCHEN","The room where food is prepared."],["TOOTHBRUSH","A small brush used to clean your teeth."],["SUITCASE","A case used to pack clothes for travel."]],
Bollywood:[["MOVIE","A film watched in a cinema or at home."],["SONGS","Music tracks heard in films."],["STARS","Famous actors loved by audiences."],["LYRIC","Words written for a song."],["SCENE","One part of a film."],["STORY","The events told in a film."],["DIALOGUE","Spoken lines between characters."],["DANCE","A performance often seen in Hindi films."],["SINGER","A person who sings film songs."],["COMEDY","A film style made to make people laugh."],["ACTION","A film style with stunts and fights."],["DRAMA","An emotional story shown on screen."],["BLOCKBUSTER","A film that becomes a major commercial hit."],["PLAYBACK","Singing recorded for an actor to lip-sync on screen."],["PREMIERE","The first public screening of a new film."],["SUPERSTAR","An actor with very widespread fame."],["SOUNDTRACK","The music and songs associated with a film."],["CHOREOGRAPHY","The planned movements performed during a dance."],["BOXOFFICE","The ticket sales and revenue of a film."],["CINEMATOGRAPHY","The art of filming scenes and choosing camera shots."]],
Cricket:[["MATCH","A game played between two teams."],["SIXER","A hit that sends the ball over the boundary."],["FOURS","Hits that reach the boundary along the ground."],["TROPHY","A prize given to the winning team."],["BATSMAN","A player who scores runs with a bat."],["STADIUM","A large ground where cricket is played."],["CAPTAIN","The player who leads the team."],["FIELD","The ground where the match is played."],["WICKET","The stumps and bails, or a batter's dismissal."],["BOWLER","The player who delivers the ball."],["BATTER","A player who faces deliveries."],["YORKER","A delivery aimed at the batter's feet."],["CENTURY","A score of one hundred runs by a batter."],["ALLROUNDER","A player who contributes with both bat and ball."],["POWERPLAY","Overs with special fielding restrictions."],["HATTRICK","Three wickets taken in three consecutive deliveries."],["WICKETKEEPER","The player standing behind the stumps to catch the ball."],["HELMET","Protective headgear worn by a batter."],["INNINGS","A team's turn to bat."],["RUNOUT","A dismissal when the fielding side breaks the stumps before a batter makes their ground."]],
Countries:[["INDIA","A country in South Asia."],["NEPAL","A Himalayan country north of India."],["BHUTAN","A Himalayan kingdom east of Nepal."],["JAPAN","An island country in East Asia."],["CHINA","A large country in East Asia."],["QATAR","A small peninsula country in the Gulf."],["UAE","A country in the Middle East."],["OMAN","A country on the southeastern coast of the Arabian Peninsula."],["THAILAND","A Southeast Asian country popular with Indian tourists."],["SINGAPORE","A city-state and travel destination in Southeast Asia."],["MALAYSIA","A Southeast Asian country with Kuala Lumpur as its capital."],["SRILANKA","An island nation south of India."],["BANGLADESH","A country to the east of India."],["AUSTRALIA","A country and continent south of Asia."],["ENGLAND","A country that is part of the United Kingdom."],["PAKISTAN","A country neighbouring India."],["RUSSIA","A very large country across Europe and Asia."],["FRANCE","A European country known for Paris."],["GERMANY","A European country known for Berlin."],["MALDIVES","An island country in the Indian Ocean."]],
Fruits:[["MANGO","A tropical stone fruit."],["APPLE","A crisp fruit that grows on trees."],["BANANA","A long curved fruit with a yellow peel."],["GRAPE","A small fruit that grows in clusters."],["ORANGE","A round citrus fruit with juicy segments."],["GUAVA","A fragrant fruit with many small seeds inside."],["PAPAYA","A tropical fruit with orange flesh and black seeds."],["JAMUN","A seasonal purple fruit popular in India."],["AMLA","A sour green fruit also called Indian gooseberry."],["CHIKOO","A sweet brown fruit with soft grainy flesh."],["COCONUT","A fruit with a hard shell and water inside."],["WATERMELON","A large juicy summer fruit."],["SITAPHAL","A sweet fruit also called custard apple."],["POMEGRANATE","A fruit filled with red juicy seeds."],["TAMARIND","A tangy pod used in Indian cooking."],["MOSAMBI","A sweet lime commonly found in India."],["PINEAPPLE","A tropical fruit with a spiky outer skin."],["LYCHEE","A juicy fruit with rough red skin and a large seed."],["POMELO","A very large citrus fruit with thick rind."],["DRAGONFRUIT","A bright fruit with white or red flesh and tiny black seeds."]],
Food:[["POHA","A popular breakfast made from flattened rice."],["UPMA","A savoury breakfast made with semolina."],["THALI","A meal served with several dishes on one plate."],["SAMOSA","A fried snack with a savoury filling."],["PAKORA","A snack made by frying vegetables in batter."],["CHAPATI","A soft Indian flatbread."],["DAL","A lentil dish commonly eaten with rice or roti."],["RICE","A grain eaten daily in many Indian homes."],["KHICHDI","A comforting dish made with rice and lentils."],["PURI","A deep-fried Indian bread."],["PARATHA","A layered or stuffed Indian flatbread."],["PAVBHAJI","A Mumbai street food of bread and mashed vegetables."],["PULAO","A rice dish cooked with spices and vegetables."],["LASSI","A yoghurt-based drink."],["DHOKLA","A soft steamed Gujarati snack."],["VADA","A savoury fried snack popular in India."],["MISAL","A spicy Maharashtrian curry usually served with farsan."],["VADAPAV","A Mumbai street-food snack with a potato fritter in a bun."],["BIRYANI","A fragrant rice dish cooked with spices."],["PANEER","A fresh Indian cheese used in many curries."]]
};



/* Hard mode stays recognisable in India: familiar longer everyday and genre words. */
priorityBank.Random.push(
  ["MORNING","The first part of the day, before afternoon."],
  ["EVENING","The part of the day after afternoon."],
  ["HOLIDAY","A day when many people do not have to work or study."],
  ["TRAFFIC","The vehicles moving on busy roads."],
  ["WEEKEND","Saturday and Sunday for many working people."],
  ["KITCHEN","The room where meals are prepared."],
  ["NOTEBOOK","A book with pages used for writing notes."],
  ["RAINCOAT","Clothing worn to stay dry in the rain."],
  ["LUGGAGE","Bags and suitcases carried while travelling."],
  ["MEDICINE","Something taken to treat an illness."]
);
priorityBank.Bollywood.push(
  ["PLAYLIST","A selected list of songs to listen to."],
  ["SONGWRITER","A person who writes songs."],
  ["FILMSTAR","A famous actor who appears in films."],
  ["SUPERHIT","A film or song that becomes extremely popular."],
  ["RELEASE","The public launch of a new film."],
  ["SINGING","The act of performing songs with the voice."],
  ["SCREENING","A public showing of a film."],
  ["DANCING","Moving to music as a performance."]
);
priorityBank.Cricket.push(
  ["BATTING","The act of scoring runs with a bat."],
  ["BOWLING","The act of delivering the ball towards the batter."],
  ["FIELDING","The work of stopping runs and taking catches."],
  ["BOUNDARY","The edge of the cricket field, also a four or six."],
  ["POWERPLAY","Overs with special fielding restrictions."],
  ["ALLROUNDER","A player who contributes with both bat and ball."],
  ["HATTRICK","Three wickets taken in three consecutive deliveries."],
  ["WICKETKEEPER","The player who stands behind the stumps."]
);
priorityBank.Countries.push(
  ["MALAYSIA","A Southeast Asian country with Kuala Lumpur as its capital."],
  ["SINGAPORE","A city-state and popular travel destination in Southeast Asia."],
  ["AUSTRALIA","A country and continent south of Asia."],
  ["PAKISTAN","A country that shares a border with India."],
  ["BANGLADESH","A country to the east of India."],
  ["MALDIVES","An island country in the Indian Ocean."],
  ["THAILAND","A Southeast Asian country popular with Indian tourists."],
  ["GERMANY","A European country with Berlin as its capital."]
);
priorityBank.Fruits.push(
  ["PINEAPPLE","A tropical fruit with a spiky outer skin."],
  ["WATERMELON","A large juicy fruit often eaten in summer."],
  ["COCONUT","A fruit with a hard shell and water inside."],
  ["JACKFRUIT","A very large fruit with a spiky outer skin."],
  ["POMEGRANATE","A fruit filled with red juicy seeds."],
  ["MUSKMELON","A sweet summer fruit with pale or orange flesh."],
  ["SITAPHAL","A sweet fruit also called custard apple."],
  ["DRAGONFRUIT","A bright fruit with white or red flesh and tiny black seeds."]
);
priorityBank.Food.push(
  ["CHAPATI","A soft Indian flatbread served with meals."],
  ["KHICHDI","A comforting dish made with rice and lentils."],
  ["PARATHA","A layered or stuffed Indian flatbread."],
  ["PAVBHAJI","A Mumbai street food of bread and mashed vegetables."],
  ["VADAPAV","A Mumbai snack with a potato fritter inside a bun."],
  ["BIRYANI","A fragrant rice dish cooked with spices."],
  ["CHUTNEY","A flavourful condiment served with snacks or meals."],
  ["SABUDANA","Pearls used to make khichdi and fasting snacks."],
  ["KACHORI","A round, flaky Indian snack with a savoury filling."],
  ["MISALPAV","A spicy Maharashtrian curry served with bread."]
);
const difficultyFits=(word:string,difficulty:string)=>{
  const n=word.length;
  if(difficulty==="Easy")return n>=3&&n<=5;
  if(difficulty==="Hard")return n>=7&&n<=14;
  return n>=4&&n<=8;
};
const shuffle=<T,>(items:T[])=>{
  const out=[...items];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
};
const prepareRoomWordPack=async(db:any,roomId:string,g:string,difficulty:string)=>{
  const {data:existing,error:existingError}=await db.from("wr_room_word_packs").select("round_number").eq("room_id",roomId);
  if(existingError)throw existingError;
  if((existing||[]).length===10)return;
  if((existing||[]).length){const {error:deleteError}=await db.from("wr_room_word_packs").delete().eq("room_id",roomId);if(deleteError)throw deleteError;}
  const candidates=new Map<string,{genre:string,difficulty:string,word:string,meaning:string,hint:string,familiarity_score:number,source:string}>();
  const add=(rows:Array<[string,string]>,score:number,source:string)=>{
    for(const [rawWord,rawMeaning] of rows||[]){
      const word=String(rawWord||"").toUpperCase().replace(/[^A-Z]/g,"");
      const meaning=String(rawMeaning||"").trim();
      if(!difficultyFits(word,difficulty)||word.length<3||word.length>18||!meaning)continue;
      if(meaning.toUpperCase().split(/[^A-Z]+/).includes(word))continue;
      const old=candidates.get(word);
      if(!old||score>old.familiarity_score)candidates.set(word,{genre:g,difficulty,word,meaning,hint:meaning,familiarity_score:score,source});
    }
  };
  add(priorityBank[g]||[],5,"india_familiar_curated");
  add(bank[g]||bank.Random,4,"curated");
  const seed=[...candidates.values()];
  if(seed.length){
    const {error:seedError}=await db.from("wr_word_bank").upsert(seed,{onConflict:"genre,difficulty,word",ignoreDuplicates:true});
    if(seedError)throw seedError;
  }
  let {data:available,error:availableError}=await db.from("wr_word_bank").select("word,meaning,hint,familiarity_score,source").eq("genre",g).eq("difficulty",difficulty);
  if(availableError)throw availableError;
  const {data:history,error:historyError}=await db.from("wr_used_words").select("word,used_at").eq("genre",g);
  if(historyError)throw historyError;
  const used=new Map((history||[]).map((x:any)=>[String(x.word).toUpperCase(),Date.parse(x.used_at)||0]));
  const freshCount=()=>((available||[]).filter((x:any)=>!used.has(String(x.word).toUpperCase())).length);
  if(freshCount()<10){
    const dynamic=await fetchGenreBank(g);
    const checked:Array<{genre:string,difficulty:string,word:string,meaning:string,hint:string,familiarity_score:number,source:string}>=[];
    for(let i=0;i<dynamic.length&&checked.length<80;i+=8){
      const batch=dynamic.slice(i,i+8).filter(([word,meaning])=>difficultyFits(word,difficulty)&&word.length<=14&&meaning);
      const results=await Promise.all(batch.map(async([word,meaning])=>({word,meaning,valid:await dictionaryValid(word)})));
      for(const item of results)if(item.valid)checked.push({genre:g,difficulty,word:item.word,meaning:item.meaning,hint:item.meaning,familiarity_score:3,source:"dictionary_validated"});
      if(checked.length>=20)break;
    }
    if(checked.length){
      const {error:dynamicError}=await db.from("wr_word_bank").upsert(checked,{onConflict:"genre,difficulty,word",ignoreDuplicates:true});
      if(dynamicError)throw dynamicError;
      const refreshed=await db.from("wr_word_bank").select("word,meaning,hint,familiarity_score,source").eq("genre",g).eq("difficulty",difficulty);
      if(refreshed.error)throw refreshed.error;
      available=refreshed.data;
    }
  }
  if((available||[]).length<10)throw new Error("We could not prepare 10 suitable words for "+g+" · "+difficulty+". Please try again.");
  const fresh=(available||[]).filter((x:any)=>!used.has(String(x.word).toUpperCase())).sort((a:any,b:any)=>(Number(b.familiarity_score)||0)-(Number(a.familiarity_score)||0)||Math.random()-0.5);
  const recycled=(available||[]).filter((x:any)=>used.has(String(x.word).toUpperCase())).sort((a:any,b:any)=>(used.get(String(a.word).toUpperCase())||0)-(used.get(String(b.word).toUpperCase())||0));
  const selected=[...fresh,...recycled].slice(0,10);
  if(selected.length<10)throw new Error("Not enough unique words are available for this match.");
  const rows=selected.map((x:any,i:number)=>({room_id:roomId,round_number:i+1,genre:g,difficulty,word:x.word,meaning:x.meaning,hint:x.hint||x.meaning,familiarity_score:x.familiarity_score||3,source:x.source||"curated"}));
  const {error:packError}=await db.from("wr_room_word_packs").insert(rows);
  if(packError)throw packError;
};
Deno.serve(async(req)=>{if(req.method==="OPTIONS")return new Response("ok",{headers:cors});if(req.method!=="POST")return json({error:"POST required"},405);try{
const url=Deno.env.get("SUPABASE_URL")!,secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default;if(!secret)throw new Error("Server key unavailable");const db=createClient(url,secret,{auth:{persistSession:false}});const b=await req.json(),action=String(b.action||"");
if(action==="create"||action==="join"){const completedCutoff=new Date(Date.now()-10*60*1000).toISOString(),abandonedCutoff=new Date(Date.now()-2*60*60*1000).toISOString();await db.from("wr_rooms").delete().eq("status","completed").lt("completed_at",completedCutoff);await db.from("wr_rooms").delete().eq("status","lobby").lt("created_at",abandonedCutoff);await db.from("wr_rooms").delete().eq("status","in_progress").lt("started_at",abandonedCutoff);const name=String(b.name||"").trim(),code=String(b.code||"").trim().toUpperCase();if(name.length<1||name.length>24)throw new Error("Enter a player name (1–24 characters)");const token=crypto.randomUUID()+crypto.randomUUID(),tokenHash=await hash(token);let data,error;if(action==="create"){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",bytes=crypto.getRandomValues(new Uint8Array(6)),roomCode=Array.from(bytes).map(x=>chars[x%chars.length]).join("");({data,error}=await db.rpc("wr_create_room",{p_code:roomCode,p_genre:String(b.genre||"Random"),p_difficulty:String(b.difficulty||"Normal"),p_name:name,p_token_hash:tokenHash}));}else{if(!/^[A-Z0-9]{6}$/.test(code))throw new Error("Enter a valid six-character room code");({data,error}=await db.rpc("wr_join_room",{p_code:code,p_name:name,p_token_hash:tokenHash}));}if(error)throw error;await notifyRoom(db,data.room_id,action==="create"?"room_created":"player_joined");return json({session:{...data,token}});}
const s=b.session||{};if(!s.room_id||!s.player_id||!s.token)throw new Error("Your player session is missing. Join the room again.");const tokenHash=await hash(String(s.token));const {data:player,error:pe}=await db.from("wr_players").select("id,room_id,display_name,is_host,status").eq("id",s.player_id).eq("room_id",s.room_id).eq("token_hash",tokenHash).maybeSingle();if(pe||!player)throw new Error("Player session invalid. Please rejoin.");const {data:room,error:re}=await db.from("wr_rooms").select("*").eq("id",s.room_id).single();if(re||!room)throw new Error("Room not found");
if(action==="leave"){if(player.status!=="exited"){const {error:exitError}=await db.from("wr_players").update({status:"exited",exited_at:new Date().toISOString(),is_host:false}).eq("id",player.id).eq("status","active");if(exitError)throw exitError;if(player.is_host){const {data:successor,error:successorError}=await db.from("wr_players").select("id").eq("room_id",room.id).eq("status","active").order("joined_at").limit(1).maybeSingle();if(successorError)throw successorError;if(successor){const {error:promoteError}=await db.from("wr_players").update({is_host:true}).eq("id",successor.id);if(promoteError)throw promoteError;}const {error:hostError}=await db.from("wr_rooms").update({host_player_id:successor?.id||null}).eq("id",room.id);if(hostError)throw hostError;}const {data:activePlayers,error:activeError}=await db.from("wr_players").select("id").eq("room_id",room.id).eq("status","active");if(activeError)throw activeError;if(!(activePlayers||[]).length){if(room.current_round>0)await db.from("wr_rounds").update({ended_at:new Date().toISOString()}).eq("room_id",room.id).eq("round_number",room.current_round).is("ended_at",null);const {error:completeError}=await db.from("wr_rooms").update({status:"completed",completed_at:new Date().toISOString()}).eq("id",room.id);if(completeError)throw completeError;}else if(room.current_round>0){const {data:currentRound}=await db.from("wr_rounds").select("id,ended_at").eq("room_id",room.id).eq("round_number",room.current_round).maybeSingle();if(currentRound&&!currentRound.ended_at){const {data:roundSubs,error:subsError}=await db.from("wr_submissions").select("player_id,is_correct").eq("round_id",currentRound.id);if(subsError)throw subsError;const allSolved=activePlayers.every((p:any)=>(roundSubs||[]).some((s:any)=>s.player_id===p.id&&s.is_correct));if(allSolved){const {error:endError}=await db.from("wr_rounds").update({ended_at:new Date().toISOString()}).eq("id",currentRound.id).is("ended_at",null);if(endError)throw endError;}}}}await notifyRoom(db,room.id,"player_exited");return json({left:true});}if(action==="close"){if(room.status!=="completed"&&!player.is_host)throw new Error("Only the host can close an active room");const {error}=await db.from("wr_rooms").delete().eq("id",room.id);if(error)throw error;await notifyRoom(db,room.id,"room_closed");return json({closed:true});}if(action==="start"||action==="next"){if(player.status!=="active")return json({error:"You have exited this match and cannot participate in further rounds."},403);if(action==="start"&&!player.is_host)throw new Error("Only the host can start the match");if(action==="next"&&room.current_round>=10){const {data:last,error:le}=await db.from("wr_rounds").select("ended_at,ends_at").eq("room_id",room.id).eq("round_number",10).maybeSingle();if(le)throw le;if(!last||(!last.ended_at&&Date.parse(last.ends_at)>Date.now()))return json({started:false,waiting:true});const {error:ce}=await db.from("wr_rooms").update({status:"completed",completed_at:new Date().toISOString()}).eq("id",room.id).eq("status","in_progress");if(ce)throw ce;await notifyRoom(db,room.id,"match_completed");return json({completed:true});}const nextRoundNumber=room.current_round+1;if(action==="start"&&nextRoundNumber===1)await prepareRoomWordPack(db,room.id,room.genre,room.difficulty);const {data:pack,error:packError}=await db.from("wr_room_word_packs").select("word,meaning,hint,difficulty").eq("room_id",room.id).eq("round_number",nextRoundNumber).maybeSingle();if(packError)throw packError;if(!pack)throw new Error("The prepared word pack is missing. Please ask the host to restart the room.");const answer=pack.word,hint=pack.hint;const {data,error}=await db.rpc("wr_start_round",{p_room_id:room.id,p_player_id:player.id,p_token_hash:tokenHash,p_answer:answer,p_hint:hint});if(error)throw error;const usedAt=new Date().toISOString();const [{error:historyError},{error:bankUsageError}]=await Promise.all([db.from("wr_used_words").upsert({genre:room.genre,word:answer,used_at:usedAt},{onConflict:"genre,word"}),db.from("wr_word_bank").update({last_used_at:usedAt}).eq("genre",room.genre).eq("difficulty",room.difficulty).eq("word",answer)]);if(historyError)throw historyError;if(bankUsageError)throw bankUsageError;await notifyRoom(db,room.id,action==="start"?"match_started":"round_started");return json({started:true,wordPackPrepared:nextRoundNumber===1,...data});}

const guessDictionaryCache=new Map<string,{valid:boolean;expires:number}>();
const localFallbackWords=new Set(("ABOUT ABOVE ACTOR AFTER AGAIN AIRPORT ALBUM ALONE ALWAYS ANGEL APPLE APRIL ARENA ARGUE ARISE ARRAY AUDIO AVOID AWARD BABY BACK BADGE BAKER BASIC BEACH BEGAN BEGIN BEING BELOW BENCH BERRY BIRTH BLACK BLAME BLANK BLAST BLAZE BLIND BLOCK BLOOD BOARD BONUS BRAIN BRAND BREAD BREAK BRICK BRIDE BRING BROAD BROKE BROWN BUILD BUILT BUNCH BURST CABLE CANDY CARRY CATCH CAUSE CHAIN CHAIR CHARM CHART CHEAP CHECK CHEER CHEST CHIEF CHILD CHINA CHIPS CHORD CIGAR CIVIL CLAIM CLASS CLEAN CLEAR CLERK CLICK CLIMB CLOCK CLOSE CLOUD COACH COAST COLOR COMET COMIC COULD COUNT COURT COVER CRAFT CRANE CRAZY CREAM CRIME CROSS CROWD CROWN CURVE CYCLE DANCE DATED DEALT DEATH DEBUT DECOR DELAY DEPTH DEVIL DIARY DIGIT DINER DIRTY DOING DOUBT DOZEN DRAFT DRAMA DREAM DRESS DRINK DRIVE EARTH EIGHT ELDER ELECT EMPTY ENEMY ENJOY ENTER ENTRY EQUAL ERROR EVENT EVERY EXACT EXIST EXTRA FAITH FALSE FAULT FAVOR FEAST FIELD FIFTH FIFTY FIGHT FINAL FIRST FIXED FLAME FLASH FLEET FLOOR FOCUS FORCE FORTH FORTY FOUND FRAME FRANK FRESH FRONT FRUIT FULLY FUNNY GIANT GIVEN GLASS GLOBE GOING GRACE GRADE GRAND GRANT GRAPE GRAPH GRASS GREAT GREEN GROSS GROUP GROWN GUARD GUESS GUEST GUIDE HAPPY HEART HEAVY HELLO HONEY HONOR HORSE HOTEL HOUSE HUMAN IDEAL IMAGE INDEX INDIA INNER INPUT ISSUE JAPAN JOKER JUDGE JUICE KNOWN LABEL LARGE LASER LATER LAUGH LAYER LEARN LEAST LEAVE LEGAL LEVEL LIGHT LIMIT LUNCH MAGIC MAJOR MAKER MANGO MARCH MATCH MAYBE MEANT MEDIA MERCY METAL MIGHT MINOR MODEL MONEY MONTH MORAL MOTOR MOUNT MOUSE MOUTH MOVIE MUSIC NAKED NEVER NIGHT NINTH NOISE NORTH NOVEL NURSE OCEAN OFFER OFTEN ORDER OTHER OUGHT PAINT PANEL PAPER PARTY PEACE PEACH PENNY PHONE PHOTO PIANO PIECE PILOT PITCH PLACE PLAIN PLANE PLANT PLATE POINT POWER PRESS PRICE PRIDE PRIME PRINT PRIOR PRIZE PROOF PROUD QUEEN QUICK QUIET QUITE RADIO RAISE RANGE RAPID RATIO REACH REACT READY REALM REBEL REFER RELAX REPLY RIGHT RIVER ROBOT ROCKY ROUGH ROUND ROUTE ROYAL RUGBY SAINT SALAD SCALE SCARE SCENE SCOPE SCORE SENSE SERVE SEVEN SHADE SHAKE SHALL SHAPE SHARE SHARP SHEET SHELF SHELL SHIFT SHINE SHIRT SHOCK SHOOT SHORT SHOWN SIGHT SIGMA SINCE SKILL SLEEP SLICE SLIDE SMALL SMART SMILE SMOKE SOLAR SOLID SOLVE SOUND SOUTH SPACE SPARE SPEAK SPEED SPEND SPENT SPICE SPICY SPINE SPLIT SPOKE SPORT STAFF STAGE STAND START STATE STEAM STEEL STEEP STICK STILL STOCK STONE STOOD STORE STORM STORY STRIP STUDY STUFF STYLE SUGAR SUITE SUPER SWEET TABLE TAKEN TASTE TEACH TEAMM TENET THANK THEME THERE THESE THICK THING THINK THIRD THOSE THREE THROW TIGER TITLE TODAY TOKEN TOTAL TOUCH TOUGH TOWER TRACK TRADE TRAIN TREAT TREND TRIAL TRIBE TRICK TRIED TROOP TRUCK TRULY TRUST TRUTH TWICE UNDER UNION UNITY UNTIL UPPER UPSET URBAN USAGE USUAL VALID VALUE VIDEO VIRAL VISIT VITAL VOCAL VOICE WASTE WATCH WATER WHEEL WHERE WHICH WHILE WHITE WHOLE WOMAN WORLD WORRY WORSE WORST WORTH WOULD WRITE WRONG YOUNG YOUTH MISAL VADA POHA UPMA THALI SAMOSA PAKORA CHAPATI KHICHDI PURI PARATHA PAVBHAJI PULAO LASSI DHOKLA BIRYANI PANEER IDLI DOSA RASAM SAMBAR PONGAL APPAM PUTTU THEPLA DAL ROTI NAAN KULCHA BHAJI SABZI SABUDANA MODAK FARSAN JALEBI KULFI").split(" "));
const validateMultiplayerGuess=async(db:any,roomId:string,word:string):Promise<"valid"|"invalid"|"unavailable">=>{
  const key=word.toUpperCase();
  // Race all three independent sources. The first positive match wins;
  // unresolved lookups are cancelled where the client supports AbortSignal.
  const controllers=[new AbortController(),new AbortController(),new AbortController()];
  const [packController,bankController,apiController]=controllers;
  const checks:Promise<"valid"|"invalid"|"unavailable">[]=[
    (async()=>{
      try{
        const {data,error}=await db.from("wr_room_word_packs").select("word").eq("room_id",roomId).ilike("word",key).limit(1).abortSignal(packController.signal);
        if(error)throw error;
        return data?.length?"valid":"invalid";
      }catch{return "unavailable";}
    })(),
    (async()=>{
      try{
        const {data,error}=await db.from("wr_word_bank").select("word").ilike("word",key).limit(1).abortSignal(bankController.signal);
        if(error)throw error;
        return data?.length?"valid":"invalid";
      }catch{return "unavailable";}
    })(),
    (async()=>{
      try{
        const response=await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(key),{headers:{Accept:"application/json"},signal:AbortSignal.any([apiController.signal,AbortSignal.timeout(3500)])});
        if(response.status===404)return "invalid";
        if(!response.ok)return "unavailable";
        const entries=await response.json();
        return Array.isArray(entries)&&entries.some((entry:any)=>(entry.meanings||[]).some((meaning:any)=>(meaning.definitions||[]).some((definition:any)=>String(definition.definition||"").trim())))?"valid":"invalid";
      }catch{return "unavailable";}
    })()
  ];
  return await new Promise(resolve=>{
    let pending=checks.length,hasUnavailable=false,finished=false;
    const finish=(status:"valid"|"invalid"|"unavailable")=>{
      if(finished)return;
      finished=true;
      if(status==="valid")for(const controller of controllers)controller.abort();
      resolve(status);
    };
    for(const check of checks){
      check.then(status=>{
        if(finished)return;
        if(status==="valid"){finish("valid");return;}
        if(status==="unavailable")hasUnavailable=true;
        pending--;
        if(pending===0)finish(hasUnavailable?"unavailable":"invalid");
      }).catch(()=>{
        if(finished)return;
        hasUnavailable=true;
        pending--;
        if(pending===0)finish("unavailable");
      });
    }
  });
};
if(action==="guess"){if(player.status!=="active")return json({error:"You have exited this match and cannot participate in further rounds."},403);const guess=String(b.guess||"").trim().toUpperCase();if(!/^[A-Z]{3,14}$/.test(guess))return json({error:"Enter a valid word using 3–14 letters."},400);const [roundResult,wordStatus]=await Promise.all([db.from("wr_rounds").select("id,answer").eq("room_id",room.id).eq("round_number",room.current_round).single(),validateMultiplayerGuess(db,room.id,guess)]);const {data:round,error}=roundResult;if(error||!round)throw new Error("Round not active");if(wordStatus==="invalid")return json({error:"Not a valid dictionary word. Try another word."},400);if(wordStatus==="unavailable")return json({error:"Dictionary service is temporarily unavailable. Please try again."},503);const answer=String(round.answer||"").toUpperCase();const feedback=Array(guess.length).fill("absent");const remaining:Record<string,number>={};for(let i=0;i<answer.length;i++){if(guess[i]===answer[i])feedback[i]="correct";else remaining[answer[i]]=(remaining[answer[i]]||0)+1;}for(let i=0;i<guess.length;i++){if(feedback[i]==="correct")continue;const ch=guess[i];if(remaining[ch]>0){feedback[i]="present";remaining[ch]--;}}const {data,error:se}=await db.rpc("wr_submit_guess",{p_room_id:room.id,p_round_id:round.id,p_player_id:player.id,p_token_hash:tokenHash,p_guess:guess});if(se)throw se;void notifyRoom(db,room.id,"guess_submitted").catch(()=>{});return json({...data,feedback});}
if(action!=="state")throw new Error("Unknown action");const {data:players}=await db.from("wr_players").select("id,display_name,is_host,status,exited_at,score,correct_count,joined_at").eq("room_id",room.id).order("joined_at");let round=null,submissions=[];if(room.current_round>0){const {data:r}=await db.from("wr_rounds").select("id,round_number,hint,answer,started_at,ends_at,ended_at").eq("room_id",room.id).eq("round_number",room.current_round).maybeSingle();round=r?{id:r.id,round_number:r.round_number,hint:r.hint,started_at:r.started_at,ends_at:r.ends_at,ended_at:r.ended_at,answer_length:String(r.answer||"").length,answer:r.ended_at?String(r.answer||""):null}:null;if(r){if(!r.ended_at&&Date.now()>=Date.parse(r.ends_at)){const endedAt=new Date().toISOString();await db.from("wr_rounds").update({ended_at:endedAt}).eq("id",r.id).is("ended_at",null);round={...round,ended_at:endedAt,answer:String(r.answer||"")};}const {data:subs}=await db.from("wr_submissions").select("player_id,guess,is_correct,submission_order,points_awarded,submitted_at").eq("round_id",r.id).order("submitted_at");submissions=subs||[];const activePlayers=(players||[]).filter((p:any)=>p.status==="active");const allSolved=activePlayers.length>0&&activePlayers.every(p=>submissions.some(x=>x.player_id===p.id&&x.is_correct));if(allSolved&&!r.ended_at){const endedAt=new Date().toISOString();await db.from("wr_rounds").update({ended_at:endedAt}).eq("id",r.id).is("ended_at",null);round={...round,ended_at:endedAt,answer:String(r.answer||"")};}}}
const {data:averages}=await db.rpc("wr_match_average_times",{p_room_id:room.id});const avgMap=new Map((averages||[]).map((x:any)=>[x.player_id,x.avg_ms]));const leaderboard=(players||[]).map(p=>({...p,avg_ms:avgMap.get(p.id)??null})).sort((a,b)=>b.score-a.score||b.correct_count-a.correct_count||(a.avg_ms??Number.MAX_SAFE_INTEGER)-(b.avg_ms??Number.MAX_SAFE_INTEGER)||a.joined_at.localeCompare(b.joined_at)).map((p,i)=>({...p,position:i+1}));return json({room:{room_code:room.room_code,genre:room.genre,difficulty:room.difficulty,status:room.status,current_round:room.current_round,total_rounds:10},players:players||[],round,submissions,leaderboard,me:player.id,server_now:new Date().toISOString()});
}catch(e){const err=e as {message?:string;code?:string};const message=err?.code==="23505"?"That player name is already taken in this room. Please choose another name.":(err?.message||"Unexpected server error");return json({error:message},400)}});
