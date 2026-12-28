// Source for data/tours.json: what the Play button shows. Run after ch23.mjs. Facts and page numbers only, paraphrased.
import { readFileSync, writeFileSync } from 'node:fs';
const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const { places, first, last } = read('./ch23.json'), { units } = read('./forces.json');

// Armies: [page, clock from, clock to, seconds the clock runs, title, text, places in frame, units it is about, arrows, note]
// Units glide between the dated points in forces.json. Arrows are only for moves that file has no unit for.
const EAST = ['konigsberg', 'riga', 'minsk', 'brest', 'kiev', 'kishinev'], G3 = ['Army Group North', 'Army Group Centre', 'Army Group South'], REDS = ['Northwestern Front', 'Western Front', 'Southwestern Front', 'Southern Front'];
const armies = [
[714,'1940-06-14','1940-06-18',4,'Red Army takes the Baltic States','While Germany finishes France, Soviet troops occupy Lithuania on June 15, then Latvia and Estonia.',['kaunas','riga','tallinn','leningrad','minsk'],[],['moscow>riga:S','moscow>kaunas:S','leningrad>tallinn:S']],
[715,'1940-06-26','1940-06-30',4,'Bessarabia and northern Bucovina','Rumania yields to a Soviet ultimatum on June 27. Troops march in the next day.',['kishinev','czernowitz','bucharest','odessa','kiev'],[],['odessa>kishinev:S','kiev>czernowitz:S']],
[718.57,'1940-07-18','1940-09-14',5,'Germany turns east','Divisions begin moving from the West to Poland, quietly, so that Russia will not suspect an offensive.',['paris','berlin','warsaw'],['18th Army','Army Group B'],['paris>warsaw:G']],
[734,'1940-09-11','1940-09-18',5,'Italy enters Egypt','Graziani\u2019s army advances sixty miles to Sidi Barrani and stops.',['tobruk','bardia','barrani','matruh','alex'],['Italian 10th','British desert force'],[]],
[720.1,'1940-10-08','1940-10-14',3,'A \u201cmission\u201d to Rumania','German troops arrive, officially as trainers. Their real task is to hold the oil and prepare a southern flank.',['vienna','bucharest','ploesti'],['Military mission'],['vienna>bucharest:G']],
[733,'1940-10-27','1940-11-24',8,'Italy invades Greece','Mussolini attacks without telling Hitler in time. Within a week it is a rout, and the Greeks push into Albania.',['tepelene','salonika','athens','taranto'],['Italian armies','Greek Army'],[]],
[735.7,'1940-12-08','1941-02-08',12,'Wavell destroys the Italian Tenth Army','A small British force sweeps across Cyrenaica and cuts the Italians off at Beda Fomm.',['benghazi','fomm','tobruk','bardia','barrani'],['Italian 10th','British desert force','XIII Corps'],[]],
[743,'1941-02-13','1941-02-20',4,'Rommel reaches Africa','Hitler sends an armored division to save the Italians. British intelligence notices only at the end of the month.',['tripoli','agheila','benghazi'],['Rommel','Cyrenaica Command'],[]],
[739.3,'1941-02-27','1941-03-10',6,'Across the Danube','German units enter Bulgaria from Rumania on the night of February 28, taking position against Greece.',['bucharest','sofia','salonika','belgrade'],['12th Army','1st Panzer','British W Force'],[]],
[743.1,'1941-03-30','1941-04-14',10,'Rommel retakes Cyrenaica','He strikes on the last day of March. In twelve days he surrounds Tobruk and reaches Bardia.',['agheila','benghazi','tobruk','bardia','barrani'],['Rommel','Cyrenaica Command','Tobruk garrison'],[]],
[742.35,'1941-04-05','1941-04-18',11,'Meanwhile: Yugoslavia','The clock goes back to April 5. Germany attacks the next day, Belgrade falls on the 13th, and the army surrenders on the 17th.',['zagreb','belgrade','sofia','salonika','sarajevo'],['2nd Army','1st Panzer','12th Army','Yugoslav Army','Italian 2nd'],[]],
[742.75,'1941-04-18','1941-04-28',8,'Greece falls','The northern Greek armies surrender by April 23. The British retreat south and leave by sea; Athens falls on the 27th.',['salonika','athens','tepelene','crete'],['12th Army','British W Force','Greek Army','Italian armies'],[]],
[742.93,'1941-05-19','1941-06-01',7,'Crete','German airborne troops land on May 20 and hold the island by the end of the month.',['athens','crete','alex'],['Airborne troops','Creforce','British fleet'],['athens>crete:G']],
[759.4,'1941-05-12','1941-06-21',8,'Deployment against Russia','The clock goes back to May 12. The troop timetable takes effect on May 22, and armies gather from East Prussia to Rumania.',EAST,[...G3,'Baltic District','Western District','Kiev District','Odessa District'],[]],
[765.4,'1941-06-22','1941-07-02',16,'Barbarossa','The attack begins before dawn on June 22. The bridges are taken intact, and whole Soviet armies are soon encircled.',EAST,[...G3,...REDS],[]],
[765.58,'1941-07-03','1941-07-03',1,'\u201cWon in fourteen days\u201d','Halder writes that the campaign is practically decided. The line shows the approximate front that day.',EAST,[...G3,...REDS],[]]
];

// People: [page, date, place, title, text, places a message or order goes to, note]
const people = {
hitler: ['Hitler', 'G', [
[717.4,'1940-07-31','berghof','Decides on Russia','He tells his Army chiefs that Russia must be smashed in the spring of 1941, to take away Britain\u2019s last hope.'],
[719.6,'1940-08-28','berghof','Sends his ministers to Vienna','He orders divisions ready to seize the Rumanian oil fields and dispatches Ribbentrop and Ciano to impose a settlement.',['vienna']],
[733,'1940-10-04','brenner','Meets Mussolini','He does most of the talking, and leaves out that he is sending troops to Rumania.'],
[731.7,'1940-10-23','hendaye','Nine hours with Franco','He wants Spain in the war and Gibraltar attacked. He would rather have teeth pulled, he says later, than repeat it.'],
[732.5,'1940-10-24','montoire','Meets P\u00e9tain','P\u00e9tain agrees to collaborate against Britain, but not to fight. Hitler leaves disappointed.'],
[733,'1940-10-28','florence','Too late to stop Mussolini','He steps off his train to hear that Italian troops invaded Greece at dawn.'],
[734,'1940-11-04','berlin','War conference','He plans to take Gibraltar and to invade Greece through Bulgaria.',['gibraltar','salonika']],
[722.8,'1940-11-12','berlin','Receives Molotov','He offers Russia a share of the British Empire. Molotov asks about Finland and Rumania instead.'],
[728.66,'1940-12-18','berlin','Signs Directive No. 21','Barbarossa: the armed forces are to be ready by May 15, 1941.',['moscow']],
[736.7,'1941-01-08','berghof','War council','Confident again, he decides to prop up Italy in Libya and Albania.',['tripoli','tepelene']],
[738.25,'1941-01-19','puch','Meets Mussolini\u2019s train','He is cordial about the Italian defeats and, at the Berghof, lectures his guests on the danger from Russia.'],
[738.75,'1941-02-03','berlin','\u201cThe world will hold its breath\u201d','Halder presents the plan of attack. Hitler is so excited that he asks for the operations map at once.'],
[739.97,'1941-03-04','berghof','Presses Prince Paul','He threatens the Yugoslav regent and offers him Salonika.'],
[740,'1941-03-25','vienna','Yugoslavia signs','He watches its ministers join the Tripartite Pact.'],
[740.3,'1941-03-27','berlin','Rages at the Belgrade coup','He orders Yugoslavia destroyed and puts off Barbarossa by up to four weeks.',['belgrade'],'Many later historians doubt that this delay decided the campaign.'],
[746,'1941-03-30','berlin','Orders a war without rules','He tells his commanders that Soviet commissars are to be killed.',[],'Shirer dates the speech to early March. It is usually dated March 30.'],
[755.2,'1941-04-28','berlin','Hides the plan from his ambassador','Schulenburg assures him that Russia will not attack. Hitler tells him nothing.'],
[743.6,'1941-05-04','berlin','Victory speech','He mocks Churchill in the Reichstag, then leaves for the mountains.'],
[749.65,'1941-05-10','berghof','Learns that Hess has gone','He paces his study, pointing at his forehead. Hess must be crazy, he says.'],
[759.4,'1941-06-14','berlin','Last war conference','He spends the day with his commanders and again demands a war without rules.'],
[762.65,'1941-06-21','berlin','Writes to Mussolini','He explains the attack at last, and says that he feels free again.',['rome'],'Shirer has him writing at the Wolf\u2019s Lair in East Prussia. Other sources say he did not arrive there until June 23 or 24.'],
]],
stalin: ['Stalin', 'S', [
[714,'1940-06-15','moscow','Takes the Baltic States','An ultimatum to Lithuania, then troops. Latvia and Estonia follow within days.',['kaunas','riga','tallinn']],
[715,'1940-06-26','moscow','Demands Bessarabia','He gives Rumania one day to hand it over, with northern Bucovina.',['bucharest']],
[715.3,'1940-07-13','moscow','Passes on Britain\u2019s warning','He told Cripps that he saw no German danger. Now he has Molotov give the Germans a record of the talk.',['berlin']],
[722,'1940-10-22','moscow','Accepts an invitation','He writes cordially that Molotov will come to Berlin.',['berlin']],
[727.5,'1940-11-26','moscow','Names his price','He will join the Axis pact in exchange for Finland, Bulgaria, bases at the Straits and the south toward the Persian Gulf.',['helsinki','sofia','bosporus','batum']],
[753.4,'1941-04-13','moscow','\u201cWe must remain friends\u201d','Seeing off the Japanese foreign minister at the station, he puts an arm around the German ambassador.'],
[755.6,'1941-04-22','moscow','Protests, gently','Moscow lists eighty German border flights, but its troops have orders not to fire.',['berlin']],
[756.1,'1941-05-06','moscow','Becomes premier','He takes government office for the first time. Schulenburg reads it as an effort to avoid war.'],
[752.6,'1941-05-13','moscow','Suspects a British plot','Hess\u2019s flight convinces him that Churchill and Hitler are making a deal against him.',['london'],'Shirer gives no exact day for this. The date is that of the days after the flight.'],
[765.4,'1941-06-22','moscow','Taken by surprise','The Red Army is caught unprepared along the whole front.'],
]],
molotov: ['Molotov', 'S', [
[713,'1940-06-17','moscow','Congratulates Germany','He praises the victory in France, then announces Soviet action in the Baltic States.'],
[714.4,'1940-06-23','moscow','Claims Bessarabia','He tells the German ambassador that the question can wait no longer, and adds Bucovina.',['kishinev','czernowitz']],
[720.2,'1940-09-01','moscow','Complains about Vienna','He accuses Germany of breaking the pact by settling Rumania\u2019s borders without consulting him.',['vienna']],
[721,'1940-09-26','moscow','Asks to see the small print','He wants the texts of the new pact with Japan and of the deal for German troops in Finland.',['helsinki']],
[722.8,'1940-11-12','berlin','Arrives in Berlin','He ignores talk of the Persian Gulf and presses Hitler on Finland, Rumania, Bulgaria and the Straits.'],
[725.75,'1940-11-13','berlin','In the air-raid shelter','If Britain is beaten, he asks Ribbentrop, whose bombs are falling?'],
[727.5,'1940-11-26','moscow','Delivers Stalin\u2019s terms','Back home, he gives the German ambassador the conditions for joining the Axis pact.'],
[755.5,'1941-04-04','moscow','A treaty with Yugoslavia','He tells Schulenburg that a friendship pact is about to be signed. Germany attacks Yugoslavia two days later.',['belgrade']],
[758.5,'1941-06-14','moscow','Denies the rumors','He hands Schulenburg a statement calling talk of a German attack absurd.',[],'Other sources date the broadcast to June 13.'],
[760.6,'1941-06-21','moscow','Asks what is wrong','At 9:30 in the evening he asks why Germany is dissatisfied. Schulenburg cannot say.'],
[761.9,'1941-06-22','moscow','\u201cIt is war\u201d','At dawn he hears the German declaration in silence, then asks whether Russia deserved it.'],
]],
ribbentrop: ['Ribbentrop', 'G', [
[719.6,'1940-08-28','berghof','Sent to settle Transylvania','Hitler briefs him and Ciano.'],
[719.8,'1940-08-30','vienna','Dictates the Vienna award','He browbeats both sides. The Rumanian foreign minister faints when he sees the map.',['bucharest','budapest']],
[721,'1940-09-27','berlin','Pact with Japan','Germany, Italy and Japan sign. He insists to Moscow that it is not aimed at Russia.',['moscow']],
[722,'1940-10-13','berlin','Invites Molotov','A long letter to Stalin hints at dividing the world between four powers.',['moscow']],
[732.2,'1940-10-23','hendaye','Stays behind with the Spaniards','He works through the night for a signature and leaves cursing Franco.',[],'Shirer says he failed. A secret protocol, known later, did commit Spain to join the war, with no date fixed.'],
[733,'1940-10-28','florence','Arranges a meeting, too late','On the way back from France he telephones Rome from the first German station. When the leaders meet in Florence, the invasion has begun.'],
[726.5,'1940-11-13','berlin','Molotov\u2019s host','He proposes sharing out the British Empire, in a shelter, under British bombs.'],
[740,'1941-03-25','vienna','Promises to respect Yugoslavia','He gives its ministers two letters guaranteeing their borders.',['belgrade']],
[740.4,'1941-03-27','berlin','Told to offer the spoils','After the coup, he is to promise Hungary, Rumania and Italy a slice of Yugoslavia each.',['budapest','bucharest','rome']],
[759,'1941-06-16','venice','Dodges Ciano in a gondola','He will not confirm the attack, but says that Stalin\u2019s Russia would be gone in eight weeks.'],
[762,'1941-06-22','berlin','Declares war','At four in the morning, after pacing his office, he receives the Soviet ambassador.'],
]],
schulenburg: ['Schulenburg', 'G', [
[713,'1940-06-17','moscow','Germany\u2019s ambassador in Moscow','Molotov congratulates him on France and informs him about the Baltic States.'],
[715.3,'1940-07-13','moscow','Sent a secret','He is given the record of Stalin\u2019s talk with the British ambassador and rushes it to Berlin.',['berlin']],
[720.2,'1940-09-01','moscow','Defends the Vienna award','He presents Ribbentrop\u2019s explanation. Molotov is cold.'],
[720.9,'1940-09-25','berlin','Home on leave','His deputy has to explain the pact with Japan to Molotov.',[],'Shirer says only that he had gone back to Germany.'],
[722,'1940-10-17','moscow','Delivers the invitation','He hands the letter for Stalin to Molotov, which makes Ribbentrop furious.'],
[727.5,'1940-11-26','moscow','Receives Stalin\u2019s terms','Molotov gives him the Soviet conditions for joining the pact.',['berlin']],
[753.4,'1941-04-13','moscow','Embraced by Stalin','At the railroad station, Stalin tells him that they must remain friends.'],
[755.2,'1941-04-28','berlin','Pleads with Hitler','He says that Russia will never attack Germany. Hitler does not tell him what is coming.'],
[756.1,'1941-05-12','moscow','Reports Stalin\u2019s good will','He is sure that Stalin wants to avoid a conflict, and has to deny the rumors of war.',['berlin']],
[760.6,'1941-06-21','moscow','Has no answer','Molotov asks why Germany is dissatisfied. He says that he lacks the information.'],
[761.9,'1941-06-22','moscow','Reads the declaration','At dawn he delivers it without comment. It ends his career; the Gestapo executes him in 1944.'],
]],
mussolini: ['Mussolini', 'A', [
[733,'1940-10-04','brenner','Meets Hitler','He is told nothing about German troops for Rumania.'],
[733.4,'1940-10-22','rome','Plans his revenge','He sets October 28 for an attack on Greece, and writes to Hitler in vague terms.',['athens']],
[733.6,'1940-10-28','florence','\u201cWe are on the march!\u201d','He greets Hitler on the platform with news of the invasion.'],
[738.25,'1941-01-19','puch','Summoned, after two defeats','Beaten in Greece and Egypt, he expects contempt. Hitler is friendly.'],
[741.7,'1941-03-28','rome','Told about Yugoslavia','A letter that Hitler wired around midnight tells him that Germany will act against Yugoslavia.'],
[765,'1941-06-22','riccione','Woken with the news','He grumbles that not even he disturbs his servants at night, then declares war on Russia.'],
]],
hess: ['Hess', 'G', [
[750,'1941-05-10','augsburg','Takes off alone','At 5:45 in the evening Hitler\u2019s deputy leaves in a Messerschmitt-110. Three earlier attempts had failed.'],
[750.4,'1941-05-10','eaglesham','Lands by parachute','He bails out within twelve miles of the Duke of Hamilton\u2019s home and asks a farmer to take him there.'],
[751.4,'1941-05-14','drymen','Offers a deal','Britain keeps its empire, and Germany gets a free hand in Europe. He will not deal with Churchill.',[],'Shirer does not name the place. Other sources put these talks at Buchanan Castle.'],
[752.1,'1941-06-10','mytchett','Heard by Lord Simon','A senior minister interviews him under a false name. Nothing comes of it.',[],'Shirer does not name the place. Other sources put Hess at Mytchett Place, near Aldershot.'],
]],
churchill: ['Churchill', 'B', [
[715.2,'1940-06-25','london','Warns Stalin, unanswered','He writes that German conquests threaten Russia as well as Britain.',['moscow'],'Shirer says only toward the end of June.'],
[725.75,'1940-11-13','london','Bombs for Molotov\u2019s banquet','The raid on Berlin was timed for the talks, he writes later.',['berlin']],
[758,'1941-04-03','london','Warns Stalin again','He asks Cripps to deliver a note about German troops in southern Poland. Cripps is slow to pass it on.',['moscow']],
[744.6,'1941-05-04','london','Appeals to Roosevelt','As Hitler mocks him in the Reichstag, he urges Roosevelt to bring America in.',[],'Roosevelt is off this map.'],
[750.9,'1941-05-10','ditchley','Hears about Hess','The news reaches him in the country, late on a Saturday night. He finds it too fantastic to believe.',[],'Shirer does not name the house. Other sources give Ditchley Park, near Oxford, and some date the news to May 11.'],
]] };

const bad = [], known = new Set(units.flatMap(u => [u.l, u.g, u.was?.l])), arrow = g => { const [path, k] = g.split(':'); return [...path.split('>'), k]; };
const check = (who, s, prev) => { const at = `${who} ${s.t}`; for (const k of [...s.at, ...(s.to || []), ...(s.go || []).flatMap(g => g.slice(0, 2))]) if (!places[k]) bad.push(`${k} in ${at}`); if (!(s.p >= first && s.p < last + 1)) bad.push(`page in ${at}`); if (isNaN(new Date(s.d)) || (s.d0 || s.d) > s.d) bad.push(`date in ${at}`); if (who !== 'armies' && prev && s.d < prev.d) bad.push(`order in ${at}`); for (const u of s.cast || []) if (!known.has(u)) bad.push(`${u} in ${at}`); };
const opt = (k, v) => v && v.length ? { [k]: v } : {};
const tours = [{ id: 'armies', n: 'The armies', stops: armies.map(([p, d0, d, secs, t, s, at, cast, go, note]) => ({ p, d0, d, secs, t, s, at, cast, ...opt('go', go.map(arrow)), ...opt('note', note) })) },
  ...Object.entries(people).map(([id, [n, side, stops]]) => ({ id, n, side, stops: stops.map(([p, d, k, t, s, to, note]) => ({ p, d, at: [k], t, s, ...opt('to', to), ...opt('note', note) })) }))];
for (const t of tours) t.stops.forEach((s, i) => check(t.id, s, t.stops[i - 1]));
if (bad.length) { console.error(bad); process.exit(1); }
writeFileSync(new URL('./tours.json', import.meta.url), JSON.stringify(tours, null, 1));
console.log(tours.map(t => `${t.id} ${t.stops.length}`).join(', '));
