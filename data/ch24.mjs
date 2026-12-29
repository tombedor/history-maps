// Chapter 24. Run scripts/build-chapters.mjs after editing. Facts and page positions only, paraphrased; no text from the book.
// Formats are the same as in ch23.mjs.
const KIND = { 767:'G', 768.15:'t', 768.35:'t', 769.6:'g', 770.5:'g', 770.75:'g', 772.25:'G', 772.65:'g', 772.8:'G', 772.93:'g', 773.15:'G', 773.35:'t', 774:'G', 774.1:'S', 776.55:'G', 777.4:'S', 778.45:'S', 781.05:'S', 781.4:'S', 782.1:'g', 782.75:'J', 782.92:'t' };
const TANKS = ['2nd Panzer', '3rd Panzer', '4th Panzer', '4th Army'];
const LEAD = { 767: ['Army Group Centre', 'Western Front'], 767.6: ['18th Army', 'Leningrad Front', 'Army Group North'], 769.6: ['Army Group Centre', 'Army Group North', 'Army Group South'], 770.5: ['Army Group Centre', 'Western Front'], 770.75: ['Army Group Centre', 'Army Group South'], 772.25: ['2nd Panzer', '1st Panzer', 'Southwestern Front'], 772.8: TANKS, 773.15: TANKS, 774: ['1st Panzer', 'Southern Front'], 774.1: ['1st Panzer', 'Southern Front'], 774.3: ['1st Panzer'], 775.4: ['2nd Panzer'], 776.2: TANKS, 776.55: TANKS, 777.1: TANKS, 777.4: ['Western Front', 'Kalinin Front', ...TANKS], 778.45: ['11th Army', 'Kerch landing'], 780.8: ['9th Army', 'Kalinin Front'], 781.05: ['4th Army', 'Western Front'], 781.4: ['4th Army', 'Western Front'], 782.75: ['Japanese carriers', 'US Pacific Fleet'] };
const FAR = { 772.93: ['murmansk'], 782.1: ['vologda'] };
// How much smaller than usual an area to show, where the action is close together.
const NEAR = { 772.25: .6, 772.8: .6, 773.15: .6, 774: .6, 774.1: .6, 775.4: .5, 776.2: .42, 776.55: .42, 776.68: .42, 777.1: .42, 777.4: .5, 778.45: .5, 780.8: .55, 781.05: .5, 781.4: .5, 781.65: .7 };
const MAP = { 782.75: 'world' };
const S = [
[767,'1941-07-14','Three weeks in, and nearly won','Bock\u2019s army group has driven 450 miles to the edge of Smolensk. Hitler is so sure of victory that he shifts arms production to ships and planes, for use against Britain and perhaps America.',['smolensk','moscow','leningrad','kiev','bialystok'],['bialystok>smolensk']],
[767.6,'1941-09-29','Leningrad is to be wiped out','Hitler orders the city closed in and destroyed by artillery and bombing. A surrender is not to be accepted, because he does not want to feed the people.',['leningrad']],
[768.15,'1941-10-03','\u201cStruck down\u201d','Hitler returns to Berlin to tell the German people that the enemy in the East is beaten and will never rise again.',['berlin','lair','moscow'],['lair>berlin']],
[768.35,'1941-10-09','\u201cSoviet Russia is done with\u201d','After the fall of Orel, Hitler\u2019s press chief flies to Berlin and tells the world\u2019s reporters that the last Soviet armies are trapped.',['orel','vyazma','bryansk','berlin','lair'],['lair>berlin'],'Shirer dates the fall of Orel to October 8. Other sources give October 3.'],
[768.65,'1941-08-11','More Russians than anyone expected','Halder planned for 200 Soviet divisions and has counted 360. The front is too thin, and shells bounce off a new tank, the T-34.',['smolensk','minsk','kiev']],
[769.6,'1941-07-16','Moscow, or Leningrad and the Ukraine?','With Smolensk reached, Army leaders want to go straight on to Moscow. Hitler\u2019s plan puts the weight on the two flanks.',['smolensk','moscow','leningrad','kiev'],['smolensk>moscow','smolensk>leningrad','smolensk>kiev']],
[770.5,'1941-08-18','The Army asks for Moscow','Brauchitsch sends Hitler the generals\u2019 case: the main Soviet forces stand in front of the capital, so beat them there.',['moscow','smolensk','lair'],['smolensk>moscow']],
[770.75,'1941-08-21','Hitler says no','The aims before winter are the Crimea, the Donets coal, the Caucasus oil route and Leningrad. Moscow can wait.',['kiev','crimea','donets','leningrad','smolensk'],['smolensk>kiev','smolensk>leningrad','kiev>donets','kremenchug>crimea']],
[771.5,'1941-08-23','Guderian tries once more','He flies to headquarters and argues for Moscow anyway. Hitler hears him out, then says his generals know nothing about the economics of war.',['lair','moscow','kiev']],
[772.25,'1941-09-19','Kiev falls','Two armored groups meet far behind the city. The Germans claim 665,000 prisoners by September 26, but Bock\u2019s center has stood still for two months.',['kiev','lokhvitsa','kremenchug'],['glukhov>lokhvitsa','kremenchug>lokhvitsa']],
[772.65,'1941-09-05','Now hurry to Moscow','Hitler gives in and wants the attack within ten days. The tanks must first come back from the Ukraine and from Leningrad.',['smolensk','moscow','leningrad','kiev'],['leningrad>smolensk','kiev>smolensk','smolensk>moscow']],
[772.8,'1941-10-02','Typhoon begins','The great attack on Moscow opens a month later than its supporters wanted.',['vyazma','bryansk','moscow','smolensk'],['smolensk>vyazma','roslavl>vyazma','glukhov>bryansk']],
[772.93,'1941-10-02','Everything at once','Moscow is not enough. Leeb is to take Leningrad and cut the Murmansk railway. Rundstedt is to take Rostov, the Maikop oil and Stalingrad.',['rostov','maikop','stalingrad','leningrad','murmansk','moscow'],['poltava>rostov','rostov>maikop','rostov>stalingrad','smolensk>moscow']],
[773.15,'1941-10-13','Vyazma and Bryansk','Two huge encirclements. The Germans claim 650,000 prisoners, 5,000 guns and 1,200 tanks.',['vyazma','bryansk','orel','kalinin','moscow'],['smolensk>vyazma','bryansk>orel']],
[773.35,'1941-10-20','Moscow evacuates','German tanks are within forty miles. Ministries and foreign embassies leave for Kuibyshev on the Volga.',['moscow','kuibyshev'],['moscow>kuibyshev']],
[773.5,'1941-10-25','Mud','Autumn rain turns the roads to slime. Tanks are taken out of battle to drag trucks, and officers start rereading accounts of Napoleon\u2019s retreat.',['vyazma','moscow','orel'],[],'Shirer says only that the rains began in mid-October.'],
[774,'1941-11-21','Kleist takes Rostov','German radio announces that the gateway to the Caucasus is open.',['rostov','taganrog'],['taganrog>rostov']],
[774.1,'1941-11-28','Rostov is lost again','Attacked from north and south, the Germans fall back fifty miles to the Mius. No Nazi army has suffered a major setback before.',['rostov','mius','shakhty'],['shakhty>rostov'],'Shirer says the city was lost after five days. Other sources date its recapture to November 28 or 29.'],
[774.3,'1941-12-01','Rundstedt goes home','Told to stand still, he replies that it is madness and offers his command. Hitler accepts it that night, and then allows the retreat.',['mius','rostov','poltava','lair'],[],'Shirer does not say where Rundstedt was. His headquarters was at Poltava.'],
[774.6,'1941-11-07','The cold arrives','Guderian saw snow on the night of October 6 and asked for winter clothing. A month later he reports severe frostbite.',['orel','tula']],
[775.4,'1941-11-21','\u201cReached their end\u201d','Guns freeze and fires are lit under tanks to start them. After a panic south of Tula, Guderian asks to have his orders changed.',['tula','bogoroditsk','orel'],[],'Shirer\u2019s Bogorodsk is Bogoroditsk, southeast of Tula.'],
[776.2,'1941-11-22','\u201cOne final heave\u201d','German armies stand twenty to thirty miles from Moscow on three sides. Bock compares it to the Marne, where the last battalion decided the battle.',['moscow','klin','naro','tula']],
[776.55,'1941-12-01','The last attack','Tanks push from the north and from near Tula, with infantry in the center. Soviet resistance is harder than ever.',['moscow','klin','naro','tula'],['klin>moscow','naro>moscow','tula>kashira']],
[776.68,'1941-12-02','In sight of the Kremlin','A German reconnaissance unit reaches the suburb of Khimki and is thrown out the next morning.',['khimki','moscow','klin'],[],'Sources disagree about which unit it was, and doubt that anyone saw the Kremlin\u2019s spires.'],
[777.1,'1941-12-05','Stopped','It is 36 below zero, Fahrenheit. All along the 200-mile front around Moscow the attack has failed, and Guderian must pull back.',['moscow','tula','klin','kashira']],
[777.4,'1941-12-06','Zhukov strikes back','A hundred Soviet divisions attack in deep snow. Hitler did not know that they existed.',['moscow','klin','tula','kalinin'],['moscow>klin','kashira>tula','moscow>naro'],'The attack began at Kalinin on December 5. Zhukov had led the front since October 10, about eight weeks, not six.'],
[778.2,'1941-12-25','The generals fall','Bock is replaced on December 18 and Guderian on Christmas Day. Hoepner is thrown out of the Army.',['smolensk','orel','moscow','rzhev'],[],'Some sources date Guderian\u2019s dismissal to December 26. Hoepner went in January 1942.'],
[778.45,'1941-12-29','A retreat in the Crimea','Soviet troops land behind Sponeck\u2019s corps, and he pulls a division back. He is court-martialed and sentenced to death.',['feodosia','kerch','sevastopol'],['novoross>feodosia','taman>kerch']],
[778.75,'1941-12-17','Brauchitsch gives up','Ill and despised by Hitler, the head of the Army asks for the second time to be relieved.',['lair','moscow']],
[779.2,'1941-12-19','Hitler takes over the Army','He names himself Commander in Chief. Halder stays, and the generals become, he complains, mere postmen.',['lair','moscow','smolensk']],
[779.6,'1942-04-26','Above the law','The Reichstag passes a law that lets Hitler punish any German, whatever the legal rules say.',['berlin']],
[780.1,'1941-12-18','No retreat','Hitler forbids any withdrawal. Generals argue ever after over whether this saved the armies or cost them more men.',['moscow','smolensk','lair','kaluga'],[],'Shirer gives no date. The order is usually dated to December 16 to 18.'],
[780.8,'1941-12-29','Ninth Army wants to go back','Kluge phones Hitler about the crisis. Ninth Army asks to withdraw behind Rzhev, and Hitler forbids it.',['rzhev','kalinin','moscow']],
[781.05,'1942-01-03','The front torn open','Soviet troops break through between Maloyaroslavets and Borovsk. Hitler doubts his generals\u2019 nerve; Halder notes that men do not hold at 30 below.',['maloyar','borovsk','moscow','kaluga'],['moscow>maloyar']],
[781.4,'1942-01-08','Step by step','A breakthrough at Sukhinichi threatens Fourth Army\u2019s supply line. After a day of phone calls Hitler lets Kluge pull back.',['sukhinichi','kaluga','vyazma'],['kaluga>sukhinichi']],
[781.65,'1942-02-28','A million casualties','The Germans are 75 to 200 miles from Moscow. Halder counts 1,005,636 losses, almost a third of the force that went in.',['moscow','rzhev','vyazma','demyansk','sukhinichi']],
[782.1,'1941-11-19','Hitler already plans for next year','With his armies still attacking Moscow, he talks of the Caucasus in the spring and doubts that either side can destroy the other.',['caucasus','rostov','vologda','gorki','moscow'],['rostov>maikop']],
[782.75,'1941-12-07','Pearl Harbor','On the other side of the world, Japanese planes attack the American fleet and turn a European war into a world war.',['pearl','tokyo','berlin','washington'],['launch>pearl']],
[782.92,'1941-12-08','Hitler hurries back','He takes the train to Berlin. He had secretly promised Japan to join a war with America.',['berlin','lair'],['lair>berlin']]
];

// What the Play button shows. Formats as in ch23.mjs.
// Text on its own starts a part: one area of fighting, played through in date order before the next part starts.
const armies = [
'The first advance',
[769.6,'1941-07-03','1941-07-16',9,'To Smolensk','Bock\u2019s armor reaches Smolensk on July 16, two hundred miles from Moscow.',['minsk','smolensk','moscow','kiev','leningrad'],['Army Group North','Army Group Centre','Army Group South','Western Front'],[]],
[767,'1941-07-17','1941-08-21',11,'The center halts','Leeb closes on Leningrad and Rundstedt reaches the Dnieper bend. The center waits while Hitler and his generals argue.',['leningrad','smolensk','moscow','kiev','kremenchug'],['Army Group North','Army Group Centre','Army Group South','Western Front'],[]],
'Leningrad',
[767.6,'1941-08-22','1941-09-30',8,'Leningrad cut off','German troops reach Lake Ladoga on September 8. The city will be starved, not stormed.',['leningrad','riga','demyansk'],['18th Army','16th Army','4th Panzer','Leningrad Front','Finnish Army'],[]],
'Kiev and Rostov',
[772.25,'1941-08-22','1941-09-15',12,'The trap at Kiev','Guderian drives south and Kleist drives north. They meet near Lokhvitsa, far behind the city.',['kiev','lokhvitsa','kremenchug','glukhov'],['2nd Panzer','1st Panzer','6th Army','17th Army','Southwestern Front'],[]],
[774,'1941-11-10','1941-11-21',7,'Rostov taken','Kleist reaches the mouth of the Don.',['rostov','taganrog','mariupol','stalingrad'],['1st Panzer','17th Army','Southern Front'],[]],
[774.1,'1941-11-22','1941-12-02',8,'Rostov lost','A week later he is thrown back to the Mius. Hitler dismisses Rundstedt.',['rostov','taganrog','mariupol','shakhty'],['1st Panzer','Southern Front'],[]],
'Moscow',
[772.65,'1941-09-16','1941-10-01',7,'The tanks come back','Hoepner\u2019s armor moves from Leningrad and Guderian\u2019s from the Ukraine, for one more drive on Moscow.',['smolensk','moscow','glukhov','bryansk','demyansk'],['4th Panzer','3rd Panzer','2nd Panzer','Western Front','Reserve Front'],[]],
[773.15,'1941-10-02','1941-10-14',12,'Typhoon','The front breaks open. Orel falls, and Soviet armies are surrounded at Vyazma and Bryansk.',['vyazma','bryansk','orel','moscow','kalinin'],['2nd Panzer','4th Panzer','3rd Panzer','4th Army','9th Army','Western Front'],[]],
[773.35,'1941-10-15','1941-11-15',9,'Into the mud','The rain stops the advance. German tanks are within forty miles of the capital.',['moscow','kalinin','tula','vyazma','orel'],['2nd Panzer','4th Panzer','3rd Panzer','4th Army','Western Front','Kalinin Front'],[]],
[776.55,'1941-11-16','1941-12-05',12,'The last heave','The armies push to within twenty miles of Moscow and can go no farther.',['moscow','klin','tula','naro'],['3rd Panzer','4th Panzer','4th Army','2nd Panzer','Western Front','New armies'],[]],
[777.4,'1941-12-06','1941-12-31',12,'Zhukov\u2019s counterattack','Fresh Soviet armies strike north and south of the city. Klin, Kalinin and Kaluga are retaken.',['moscow','klin','kalinin','tula','kaluga','rzhev'],['Western Front','Kalinin Front','New armies','3rd Panzer','4th Panzer','4th Army','2nd Panzer','9th Army'],[]],
[781.65,'1942-01-02','1942-02-28',12,'Winter battles','Soviet troops push deep behind Rzhev and Vyazma. Hitler orders the armies to hold, and the front freezes.',['moscow','rzhev','vyazma','sukhinichi','demyansk'],['Western Front','Kalinin Front','Northwestern Front','9th Army','4th Army','2nd Panzer','4th Panzer'],[]],
];
const people = {
hitler: ['Hitler', 'G', [
[767.1,'1941-07-14','lair','Plans for after victory','He orders that the Army can soon shrink and that factories should turn to ships and planes.'],
[770.8,'1941-08-21','lair','Overrules his generals','The Ukraine and Leningrad come first. Moscow must wait.',['kiev','leningrad']],
[771.5,'1941-08-23','lair','Listens to Guderian','He lets him finish, then explains why he needs the grain and coal of the Ukraine.'],
[772.65,'1941-09-05','lair','Changes his mind','He wants the drive on Moscow to start within ten days.',['moscow']],
[768.15,'1941-10-03','berlin','Announces victory','He tells the German people that Russia has been struck down.'],
[782.1,'1941-11-19','lair','Doubts','He talks to his staff about next year. Halder senses that he no longer expects to destroy Russia.'],
[774.3,'1941-11-30','lair','Dismisses Rundstedt','He forbids the retreat from Rostov, then takes Rundstedt at his word and removes him.',['rostov']],
[779.2,'1941-12-19','lair','Takes command of the Army','Anyone, he tells Halder, can do this little matter of operational command.',[],'Shirer puts his train journey to Berlin on December 8, and he spoke there on the 11th; chapter 25 follows him.'],
[780.8,'1941-12-29','lair','Forbids retreat','He argues by telephone with Kluge and orders the front to stay where it is.',['rzhev']],
[781.4,'1942-01-08','lair','Gives way a little','After a day of calls he lets Kluge withdraw step by step.',['sukhinichi']],
[779.6,'1942-04-26','berlin','Made the law','The Reichstag gives him power over every German, free of all legal rules.'],
]],
guderian: ['Guderian', 'G', [
[771.5,'1941-08-23','lair','Pleads for Moscow','Brauchitsch has forbidden him to raise it. He does so anyway, alone against the whole staff.'],
[772.25,'1941-09-15','lokhvitsa','Closes the trap at Kiev','He calls the battle a great tactical victory, and leaves the strategy open to doubt.',[],'Shirer gives neither place nor day for the meeting of the two armored groups.'],
[774.6,'1941-10-06','glukhov','First snow','He asks again for winter clothing, above all boots and socks.',[],'Shirer gives no place. Guderian\u2019s headquarters was near Glukhov about then.'],
[776.1,'1941-10-20','orel','Meets an old general','A retired Czarist officer tells him that he has come twenty years too late: now all Russians will fight.',[],'Shirer gives no date. Orel fell on October 3.'],
[775.4,'1941-11-21','tula','At the end of his strength','His troops are freezing. He goes to Bock to have his orders changed.',['smolensk'],'Shirer does not say where Bock was. His headquarters was at Smolensk.'],
[777.1,'1941-12-05','tula','Breaks off the attack','It is the hardest decision he has had to take, he writes later.'],
[778.2,'1941-12-25','orel','Dismissed','Hitler removes him for ordering a retreat without permission.'],
]],
rundstedt: ['Rundstedt', 'G', [
[769.1,'1941-07-16','zhitomir','Has his doubts','He sees soon after the start that what he had been told about Russia was nonsense.',[],'Shirer names no place or day. The marker stands in the area of his army group.'],
[772.95,'1941-10-02','poltava','Laughs out loud','He is told to go four hundred miles beyond the Dnieper, to Stalingrad and the Maikop oil.',['stalingrad','maikop'],'Shirer does not say where he was. His headquarters was later at Poltava.'],
[774.3,'1941-11-30','poltava','Refuses to hold','He wires that standing still is madness. The same night he loses his command.',['lair']],
]] };
export default { chapter: 24, title: 'A Turn of the Tide', first: 767, last: 782, range: ['1941-07-01', '1942-05-05'], words: [401,646,631,524,539,582,596,640,550,601,605,628,549,524,589,411], S, KIND, LEAD, FAR, MAP, NEAR, armies, people };
