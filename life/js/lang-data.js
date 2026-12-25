/* What the Languages room teaches. One idea per line; add a line and it shows up in the lessons and games.
   Spanish is Latin American, Norwegian is Bokmål. In the sound-it-out spellings, the loud part is in capitals. */
export const LANGS = { es: ['Spanish', 'Español', ['es-MX', 'es-US', 'es-419', 'es-ES', 'es']], fr: ['French', 'Français', ['fr-FR', 'fr-CA', 'fr']], ru: ['Russian', 'Русский', ['ru-RU', 'ru']], no: ['Norwegian', 'Norsk', ['nb-NO', 'no-NO', 'nb', 'no', 'nn-NO']], uk: ['Ukrainian', 'Українська', ['uk-UA', 'uk']] };
const cut = s => s.split('|').map(x => x.trim()), nb = s => s.replace(/ ([?!:;])/g, '\u00a0$1');

/* ---------- words: English | Spanish | French | Russian | how the Russian sounds | Norwegian | Ukrainian | how the Ukrainian sounds ---------- */
const WORDS = `
# First words
hi | hola | salut | привет | pri-VYET | hei | привіт | pri-VEET
goodbye | adiós | au revoir | до свидания | da svi-DA-nya | ha det | до побачення | do po-BA-chen-nya
please | por favor | s’il vous plaît | пожалуйста | pa-ZHA-lus-ta | vær så snill | будь ласка | bood’ LAS-ka
thank you | gracias | merci | спасибо | spa-SI-ba | takk | дякую | DYA-koo-yoo
yes | sí | oui | да | da | ja | так | tak
no | no | non | нет | nyet | nei | ні | nee
good morning | buenos días | bonjour | доброе утро | DOB-ra-ye OO-tra | god morgen | доброго ранку | DOB-ro-ho RAN-koo
good night | buenas noches | bonne nuit | спокойной ночи | spa-KOY-nay NO-chi | god natt | на добраніч | na do-BRA-neech
sorry | perdón | pardon | извините | iz-vi-NI-tye | unnskyld | вибачте | VI-bach-te
you’re welcome | de nada | de rien | не за что | NYE-za-shta | bare hyggelig | нема за що | ne-MA za shcho
# Numbers
one | uno | un | один | a-DIN | en | один | o-DIN
two | dos | deux | два | dva | to | два | dva
three | tres | trois | три | tri | tre | три | tri
four | cuatro | quatre | четыре | chi-TY-rye | fire | чотири | cho-TI-ri
five | cinco | cinq | пять | pyat’ | fem | п’ять | pyat’
six | seis | six | шесть | shest’ | seks | шість | sheest’
seven | siete | sept | семь | syem’ | sju | сім | seem
eight | ocho | huit | восемь | VO-syem’ | åtte | вісім | VEE-seem
nine | nueve | neuf | девять | DYE-vyat’ | ni | дев’ять | DEV-yat’
ten | diez | dix | десять | DYE-syat’ | ti | десять | DE-syat’
# Question words
who | quién | qui | кто | kto | hvem | хто | khto
what | qué | quoi | что | shto | hva | що | shcho
where | dónde | où | где | gdye | hvor | де | de
when | cuándo | quand | когда | kag-DA | når | коли | ko-LI
why | por qué | pourquoi | почему | pa-chi-MOO | hvorfor | чому | cho-MOO
how | cómo | comment | как | kak | hvordan | як | yak
how much | cuánto | combien | сколько | SKOL’-ka | hvor mye | скільки | SKEEL’-ki
here | aquí | ici | здесь | zdyes’ | her | тут | toot
there | allí | là | там | tam | der | там | tam
# People
man | un hombre | un homme | мужчина | moosh-CHI-na | en mann | чоловік | cho-lo-VEEK
woman | una mujer | une femme | женщина | ZHEN-shchi-na | en kvinne | жінка | ZHEEN-ka
child | un niño | un enfant | ребёнок | ri-BYO-nak | et barn | дитина | di-TI-na
friend | un amigo | un ami | друг | drook | en venn | друг | drooh
mom | la mamá | la maman | мама | MA-ma | mamma | мама | MA-ma
dad | el papá | le papa | папа | PA-pa | pappa | тато | TA-to
brother | un hermano | un frère | брат | braht | en bror | брат | brat
sister | una hermana | une sœur | сестра | sis-TRA | en søster | сестра | ses-TRA
family | la familia | la famille | семья | sim-YA | en familie | сім’я | seem-YA
name | el nombre | le nom | имя | EEM-ya | et navn | ім’я | eem-YA
# Food and drink
water | el agua | l’eau | вода | va-DA | vann | вода | vo-DA
coffee | el café | le café | кофе | KO-fye | kaffe | кава | KA-va
tea | el té | le thé | чай | chai | te | чай | chai
bread | el pan | le pain | хлеб | khlyep | brød | хліб | khleeb
milk | la leche | le lait | молоко | ma-la-KO | melk | молоко | mo-lo-KO
cheese | el queso | le fromage | сыр | syr | ost | сир | sir
egg | un huevo | un œuf | яйцо | yi-TSO | et egg | яйце | yai-TSE
fish | el pescado | le poisson | рыба | RY-ba | fisk | риба | RI-ba
meat | la carne | la viande | мясо | MYA-sa | kjøtt | м’ясо | MYA-so
apple | una manzana | une pomme | яблоко | YAB-la-ka | et eple | яблуко | YAB-loo-ko
breakfast | el desayuno | le petit déjeuner | завтрак | ZAF-trak | frokost | сніданок | snee-DA-nok
dinner | la cena | le dîner | ужин | OO-zhin | middag | вечеря | ve-CHE-rya
# Describing things
good | bueno | bon | хороший | kha-RO-shiy | god | добрий | DOB-riy
bad | malo | mauvais | плохой | pla-KHOY | dårlig | поганий | po-HA-niy
big | grande | grand | большой | bal’-SHOY | stor | великий | ve-LI-kiy
small | pequeño | petit | маленький | MA-lyen’-kiy | liten | маленький | ma-LEN’-kiy
new | nuevo | nouveau | новый | NO-vy | ny | новий | no-VIY
old | viejo | vieux | старый | STA-ry | gammel | старий | sta-RIY
hot | caliente | chaud | горячий | ga-RYA-chiy | varm | гарячий | ha-RYA-chiy
cold | frío | froid | холодный | kha-LOD-ny | kald | холодний | kho-LOD-niy
beautiful | hermoso | beau | красивый | kra-SI-vy | vakker | гарний | HAR-niy
happy | feliz | heureux | счастливый | shchas-LI-vy | glad | щасливий | shchas-LI-viy
tired | cansado | fatigué | усталый | us-TA-ly | trøtt | втомлений | VTOM-le-niy
easy | fácil | facile | лёгкий | LYOKH-kiy | lett | легкий | lekh-KIY
# Doing things
to eat | comer | manger | есть | yest’ | å spise | їсти | YEES-ti
to drink | beber | boire | пить | pit’ | å drikke | пити | PI-ti
to go | ir | aller | идти | it-TI | å gå | йти | y-TI
to speak | hablar | parler | говорить | ga-va-RIT’ | å snakke | говорити | ho-vo-RI-ti
to see | ver | voir | видеть | VI-dyet’ | å se | бачити | BA-chi-ti
to know | saber | savoir | знать | znat’ | å vite | знати | ZNA-ti
to want | querer | vouloir | хотеть | kha-TYET’ | å ville | хотіти | kho-TEE-ti
to sleep | dormir | dormir | спать | spat’ | å sove | спати | SPA-ti
to read | leer | lire | читать | chi-TAT’ | å lese | читати | chi-TA-ti
to love | amar | aimer | любить | lyu-BIT’ | å elske | любити | lyoo-BI-ti
to work | trabajar | travailler | работать | ra-BO-tat’ | å jobbe | працювати | pra-tsyoo-VA-ti
to buy | comprar | acheter | покупать | pa-ku-PAT’ | å kjøpe | купувати | koo-poo-VA-ti
# Around town
street | una calle | une rue | улица | OO-li-tsa | en gate | вулиця | VOO-li-tsya
house | una casa | une maison | дом | dom | et hus | дім | deem
store | una tienda | un magasin | магазин | ma-ga-ZIN | en butikk | магазин | ma-ha-ZIN
restaurant | un restaurante | un restaurant | ресторан | ris-ta-RAN | en restaurant | ресторан | res-to-RAN
train station | la estación de tren | la gare | вокзал | vag-ZAL | en togstasjon | вокзал | vok-ZAL
airport | el aeropuerto | l’aéroport | аэропорт | a-e-ra-PORT | en flyplass | аеропорт | a-e-ro-PORT
church | una iglesia | une église | церковь | TSER-kaf’ | en kirke | церква | TSERK-va
beach | una playa | une plage | пляж | plyash | en strand | пляж | plyazh
bathroom | el baño | les toilettes | туалет | tu-a-LYET | et toalett | туалет | too-a-LET
hotel | un hotel | un hôtel | гостиница | gas-TI-ni-tsa | et hotell | готель | ho-TEL’
# At home
table | una mesa | une table | стол | stol | et bord | стіл | steel
chair | una silla | une chaise | стул | stool | en stol | стілець | stee-LETS’
bed | una cama | un lit | кровать | kra-VAT’ | en seng | ліжко | LEEZH-ko
door | una puerta | une porte | дверь | dvyer’ | en dør | двері | DVE-ree
window | una ventana | une fenêtre | окно | ak-NO | et vindu | вікно | veek-NO
kitchen | la cocina | la cuisine | кухня | KOOKH-nya | et kjøkken | кухня | KOOKH-nya
key | una llave | une clé | ключ | klyooch | en nøkkel | ключ | klyooch
phone | un teléfono | un téléphone | телефон | ti-li-FON | en telefon | телефон | te-le-FON
book | un libro | un livre | книга | KNI-ga | en bok | книга | KNI-ha
room | un cuarto | une pièce | комната | KOM-na-ta | et rom | кімната | keem-NA-ta
# Time
today | hoy | aujourd’hui | сегодня | si-VOD-nya | i dag | сьогодні | syo-HOD-nee
tomorrow | mañana | demain | завтра | ZAF-tra | i morgen | завтра | ZAV-tra
yesterday | ayer | hier | вчера | fchi-RA | i går | вчора | VCHO-ra
now | ahora | maintenant | сейчас | si-CHAS | nå | зараз | ZA-raz
later | más tarde | plus tard | позже | PO-zhe | senere | пізніше | peez-NEE-she
day | un día | un jour | день | dyen’ | en dag | день | den’
night | una noche | une nuit | ночь | noch | en natt | ніч | neech
week | una semana | une semaine | неделя | ni-DYE-lya | en uke | тиждень | TIZH-den’
month | un mes | un mois | месяц | MYE-syats | en måned | місяць | MEE-syats’
year | un año | un an | год | got | et år | рік | reek
# Colors
red | rojo | rouge | красный | KRAS-ny | rød | червоний | cher-VO-niy
blue | azul | bleu | синий | SI-niy | blå | синій | SI-neey
green | verde | vert | зелёный | zi-LYO-ny | grønn | зелений | ze-LE-niy
yellow | amarillo | jaune | жёлтый | ZHOL-ty | gul | жовтий | ZHOV-tiy
black | negro | noir | чёрный | CHOR-ny | svart | чорний | CHOR-niy
white | blanco | blanc | белый | BYE-ly | hvit | білий | BEE-liy
pink | rosado | rose | розовый | RO-za-vy | rosa | рожевий | ro-ZHE-viy
purple | morado | violet | фиолетовый | fi-a-LYE-ta-vy | lilla | фіолетовий | fee-o-LE-to-viy
orange | anaranjado | orange | оранжевый | a-RAN-zhi-vy | oransje | помаранчевий | po-ma-RAN-che-viy
brown | marrón | marron | коричневый | ka-RICH-ni-vy | brun | коричневий | ko-RICH-ne-viy
# Nature
dog | un perro | un chien | собака | sa-BA-ka | en hund | собака | so-BA-ka
cat | un gato | un chat | кошка | KOSH-ka | en katt | кіт | keet
bird | un pájaro | un oiseau | птица | PTI-tsa | en fugl | птах | ptakh
sun | el sol | le soleil | солнце | SON-tse | solen | сонце | SON-tse
moon | la luna | la lune | луна | lu-NA | månen | місяць | MEE-syats’
sea | el mar | la mer | море | MO-rye | havet | море | MO-re
mountain | una montaña | une montagne | гора | ga-RA | et fjell | гора | ho-RA
tree | un árbol | un arbre | дерево | DYE-ri-va | et tre | дерево | DE-re-vo
flower | una flor | une fleur | цветок | tsvi-TOK | en blomst | квітка | KVEET-ka
rain | la lluvia | la pluie | дождь | dosht’ | regn | дощ | doshch
snow | la nieve | la neige | снег | snyek | snø | сніг | sneeh
star | una estrella | une étoile | звезда | zvyez-DA | en stjerne | зірка | ZEER-ka`;

/* ---------- phrases: English | Spanish | sounds like | French | … | Russian | … | Norwegian | … ---------- */
const PHRASES = `
# Getting by
Do you speak English? | ¿Habla inglés? | AH-blah een-GLES | Parlez-vous anglais ? | par-lay-VOO ahn-GLAY | Вы говорите по-английски? | vy ga-va-RI-tye pa-an-GLIY-ski | Snakker du engelsk? | SNAHK-er doo ENG-elsk | Ви говорите англійською? | vi ho-VO-ri-te an-HLEEY-s’ko-yoo
I don’t understand. | No entiendo. | noh en-TYEN-doh | Je ne comprends pas. | zhuh nuh kohn-prahn PAH | Я не понимаю. | ya nye pa-ni-MA-yu | Jeg forstår ikke. | yai for-STOR ick-eh | Я не розумію. | ya ne ro-zoo-MEE-yoo
Can you say it again? | ¿Puede repetir? | PWEH-deh reh-peh-TEER | Vous pouvez répéter ? | voo poo-vay ray-pay-TAY | Повторите, пожалуйста. | paf-ta-RI-tye pa-ZHA-lus-ta | Kan du si det igjen? | kahn doo SEE deh ee-YEN | Повторіть, будь ласка. | pov-to-REET’ bood’ LAS-ka
More slowly, please. | Más despacio, por favor. | mahs des-PAH-syoh por fah-VOR | Plus lentement, s’il vous plaît. | plew lahnt-MAHN seel voo PLEH | Помедленнее, пожалуйста. | pa-MYED-li-ni-ye pa-ZHA-lus-ta | Litt saktere, takk. | lit SAHK-teh-reh tahk | Повільніше, будь ласка. | po-veel’-NEE-she bood’ LAS-ka
How do you say this? | ¿Cómo se dice esto? | KOH-moh seh DEE-seh ES-toh | Comment on dit ça ? | koh-mahn ohn dee SAH | Как это сказать? | kak E-ta ska-ZAT’ | Hvordan sier man dette? | VOOR-dahn SEE-er mahn DET-teh | Як це сказати? | yak tse ska-ZA-ti
I’m learning. | Estoy aprendiendo. | es-TOY ah-pren-DYEN-doh | J’apprends. | zhah-PRAHN | Я учусь. | ya u-CHUS’ | Jeg holder på å lære. | yai HOL-er poh oh LAA-reh | Я вчуся. | ya VCHOO-sya
I don’t know. | No sé. | noh SEH | Je ne sais pas. | zhuh nuh say PAH | Я не знаю. | ya nye ZNA-yu | Jeg vet ikke. | yai VEHT ick-eh | Я не знаю. | ya ne ZNA-yoo
# Meeting people
How are you? | ¿Cómo estás? | KOH-moh es-TAHS | Comment ça va ? | koh-mahn sah VAH | Как дела? | kak di-LA | Hvordan går det? | VOOR-dahn GOR deh | Як справи? | yak SPRA-vi
What’s your name? | ¿Cómo te llamas? | KOH-moh teh YAH-mahs | Comment tu t’appelles ? | koh-mahn tew tah-PEL | Как тебя зовут? | kak ti-BYA za-VOOT | Hva heter du? | vah HEH-ter doo | Як тебе звати? | yak te-BE ZVA-ti
My name is… | Me llamo… | meh YAH-moh | Je m’appelle… | zhuh mah-PEL | Меня зовут… | mi-NYA za-VOOT | Jeg heter… | yai HEH-ter | Мене звати… | me-NE ZVA-ti
Nice to meet you. | Mucho gusto. | MOO-choh GOOS-toh | Enchantée. | ahn-shahn-TAY | Очень приятно. | O-chen’ pri-YAT-na | Hyggelig å møte deg. | HEW-geh-lee oh MUR-teh dai | Дуже приємно. | DOO-zhe pri-YEM-no
Where are you from? | ¿De dónde eres? | deh DOHN-deh EH-res | Tu viens d’où ? | tew vyan DOO | Ты откуда? | ty at-KOO-da | Hvor kommer du fra? | voor KOM-er doo frah | Звідки ти? | ZVEED-ki ti
I’m from the United States. | Soy de Estados Unidos. | soy deh es-TAH-dohs oo-NEE-dohs | Je viens des États-Unis. | zhuh vyan day zay-tah-zew-NEE | Я из Америки. | ya iz a-MYE-ri-ki | Jeg er fra USA. | yai ar frah oo-ess-AH | Я з Америки. | ya z a-ME-ri-ki
See you later! | ¡Hasta luego! | AH-stah LWEH-goh | À plus tard ! | ah plew TAR | До встречи! | da FSTRYE-chi | Vi ses! | vee SEHS | До зустрічі! | do ZOOS-tree-chee
# Eating out
A table for two, please. | Una mesa para dos, por favor. | OO-nah MEH-sah pah-rah DOHS por fah-VOR | Une table pour deux, s’il vous plaît. | ewn TAH-bluh poor DUH seel voo PLEH | Столик на двоих, пожалуйста. | STO-lik na dva-IKH pa-ZHA-lus-ta | Et bord til to, takk. | et BOOR til TOO tahk | Столик на двох, будь ласка. | STO-lik na DVOKH bood’ LAS-ka
The menu, please. | El menú, por favor. | el meh-NOO por fah-VOR | La carte, s’il vous plaît. | lah KART seel voo PLEH | Меню, пожалуйста. | mi-NYU pa-ZHA-lus-ta | Kan jeg få menyen? | kahn yai foh meh-NEW-en | Меню, будь ласка. | me-NYOO bood’ LAS-ka
I’d like… | Quisiera… | kee-SYEH-rah | Je voudrais… | zhuh voo-DREH | Можно мне… | MOZH-na mnye | Jeg vil gjerne ha… | yai vil YAR-neh hah | Можна мені… | MOZH-na me-NEE
It’s delicious! | ¡Está delicioso! | es-TAH deh-lee-SYOH-soh | C’est délicieux ! | say day-lee-SYUH | Очень вкусно! | O-chen’ FKUS-na | Det er kjempegodt! | deh ar HYEM-peh-got | Дуже смачно! | DOO-zhe SMACH-no
I’m allergic to… | Tengo alergia a… | TEN-goh ah-LEHR-hyah ah | Je suis allergique à… | zhuh swee zah-lehr-ZHEEK ah | У меня аллергия на… | u mi-NYA a-lir-GI-ya na | Jeg er allergisk mot… | yai ar ah-LAR-gisk moot | У мене алергія на… | oo ME-ne a-ler-HEE-ya na
The check, please. | La cuenta, por favor. | lah KWEN-tah por fah-VOR | L’addition, s’il vous plaît. | lah-dee-SYOHN seel voo PLEH | Счёт, пожалуйста. | shchot pa-ZHA-lus-ta | Kan jeg få regningen? | kahn yai foh RAI-ning-en | Рахунок, будь ласка. | ra-KHOO-nok bood’ LAS-ka
# Getting around
Where is the bathroom? | ¿Dónde está el baño? | DOHN-deh es-TAH el BAH-nyoh | Où sont les toilettes ? | oo sohn lay twah-LET | Где туалет? | gdye tu-a-LYET | Hvor er toalettet? | voor ar too-ah-LET-eh | Де туалет? | de too-a-LET
How much is it? | ¿Cuánto cuesta? | KWAHN-toh KWES-tah | C’est combien ? | say kohm-BYAN | Сколько это стоит? | SKOL’-ka E-ta STO-it | Hvor mye koster det? | voor MEW-eh KOS-ter deh | Скільки це коштує? | SKEEL’-ki tse KOSH-too-ye
A ticket to…, please. | Un boleto a…, por favor. | oon boh-LEH-toh ah | Un billet pour…, s’il vous plaît. | uhn bee-YAY poor | Один билет до…, пожалуйста. | a-DIN bi-LYET da | En billett til …, takk. | en bil-LET til | Один квиток до…, будь ласка. | o-DIN kvi-TOK do
Left | A la izquierda | ah lah ees-KYEHR-dah | À gauche | ah GOHSH | Налево | na-LYE-va | Til venstre | til VEN-streh | Ліворуч | lee-VO-rooch
Right | A la derecha | ah lah deh-REH-chah | À droite | ah DRWAHT | Направо | na-PRA-va | Til høyre | til HOY-reh | Праворуч | pra-VO-rooch
Straight ahead | Todo recto | TOH-doh REK-toh | Tout droit | too DRWAH | Прямо | PRYA-ma | Rett fram | ret FRAHM | Прямо | PRYA-mo
When does it open? | ¿A qué hora abre? | ah keh OH-rah AH-breh | Ça ouvre à quelle heure ? | sah OO-vruh ah kel UR | Когда открывается? | kag-DA at-kry-VA-yet-sa | Når åpner det? | nor OP-ner deh | Коли відчиняється? | ko-LI veed-chi-NYA-yet’-sya
# If something’s wrong
Help! | ¡Ayuda! | ah-YOO-dah | À l’aide ! | ah LED | Помогите! | pa-ma-GI-tye | Hjelp! | yelp | Допоможіть! | do-po-mo-ZHEET’
Can you help me? | ¿Me puede ayudar? | meh PWEH-deh ah-yoo-DAR | Vous pouvez m’aider ? | voo poo-vay may-DAY | Вы можете мне помочь? | vy MO-zhi-tye mnye pa-MOCH | Kan du hjelpe meg? | kahn doo YEL-peh mai | Ви можете мені допомогти? | vi MO-zhe-te me-NEE do-po-moh-TI
I need a doctor. | Necesito un médico. | neh-seh-SEE-toh oon MEH-dee-koh | J’ai besoin d’un médecin. | zhay buh-zwan duhn mayd-SAN | Мне нужен врач. | mnye NOO-zhin vrach | Jeg trenger en lege. | yai TRENG-er en LEH-geh | Мені потрібен лікар. | me-NEE po-TREE-ben LEE-kar
I don’t feel well. | No me siento bien. | noh meh SYEN-toh byen | Je ne me sens pas bien. | zhuh nuh muh sahn pah BYAN | Мне плохо. | mnye PLO-kha | Jeg føler meg ikke bra. | yai FUR-ler mai ick-eh BRAH | Мені погано. | me-NEE po-HA-no
Call the police. | Llame a la policía. | YAH-meh ah lah poh-lee-SEE-ah | Appelez la police. | ah-play lah poh-LEES | Вызовите полицию. | VY-za-vi-tye pa-LI-tsy-yu | Ring politiet. | ring poh-lee-TEE-eh | Викличте поліцію. | VI-klich-te po-LEE-tsee-yoo
# Kind words
Happy birthday! | ¡Feliz cumpleaños! | feh-LEES koom-pleh-AH-nyohs | Joyeux anniversaire ! | zhwah-yuh zah-nee-vehr-SEHR | С днём рождения! | z dnyom razh-DYE-ni-ya | Gratulerer med dagen! | grah-too-LEH-rer meh DAH-gen | З днем народження! | z dnem na-ROD-zhen-nya
I love you. | Te amo. | teh AH-moh | Je t’aime. | zhuh TEM | Я тебя люблю. | ya ti-BYA lyu-BLYU | Jeg elsker deg. | yai EL-sker dai | Я тебе люблю. | ya te-BE lyoob-LYOO
I miss you. | Te extraño. | teh ex-TRAH-nyoh | Tu me manques. | tew muh MAHNK | Я скучаю по тебе. | ya sku-CHA-yu pa ti-BYE | Jeg savner deg. | yai SAHV-ner dai | Я сумую за тобою. | ya soo-MOO-yoo za to-BO-yoo
Congratulations! | ¡Felicidades! | feh-lee-see-DAH-des | Félicitations ! | fay-lee-see-tah-SYOHN | Поздравляю! | paz-drav-LYA-yu | Gratulerer! | grah-too-LEH-rer | Вітаю! | vee-TA-yoo
Good luck! | ¡Buena suerte! | BWEH-nah SWEHR-teh | Bonne chance ! | bun SHAHNSS | Удачи! | u-DA-chi | Lykke til! | LICK-eh til | Щасти тобі! | shchas-TI to-BEE
God bless you. | Que Dios te bendiga. | keh DYOHS teh ben-DEE-gah | Que Dieu te bénisse. | kuh DYUH tuh bay-NEESS | Благослови тебя Бог. | bla-ga-sla-VI ti-BYA bokh | Gud velsigne deg. | gewd vel-SING-neh dai | Нехай Бог тебе благословить. | ne-KHAI boh te-BE bla-ho-slo-VIT’
Merry Christmas! | ¡Feliz Navidad! | feh-LEES nah-vee-DAHD | Joyeux Noël ! | zhwah-yuh noh-EL | С Рождеством! | s razh-dist-VOM | God jul! | goo YOOL | З Різдвом! | z reezd-VOM`;

/* ---------- the basics: # heading, > a line to read, or: the words | what they mean | how they sound ---------- */
const BASICS = {
es: `
# How it sounds
> The five vowels never change: a = ah, e = eh, i = ee, o = oh, u = oo. Learn those and you can read almost anything out loud.
ñ, as in mañana | tomorrow | mah-NYAH-nah
ll, as in calle | street | KAH-yeh
j, as in jugo | juice, a strong h | HOO-goh
h, as in hola | hi, the h is silent | OH-lah
rr, as in perro | dog, roll it | PEH-rroh
# Who’s doing it
> You can usually leave these out. The end of the verb already says who.
yo | I
tú | you, to a friend
usted | you, to be polite
él, ella | he, she
nosotros, nosotras | we
ustedes | you all
ellos, ellas | they
# “He” words and “she” words
> Every noun is one or the other. Most that end in -o take el, and most in -a take la. A few break the rule, like el día and la mano.
el libro, los libros | the book, the books
la casa, las casas | the house, the houses
un libro | a book
una casa | a house
# Two ways to say “to be”
> Ser is for what something is. Estar is for how it’s doing or where it is, right now.
Soy de Florida. | I’m from Florida.
Estoy cansada. | I’m tired. A man says cansado.
La sopa es buena. | Soup is good for you.
La sopa está buena. | This soup tastes good.
# Build a sentence
> Same order as English, with one twist: describing words usually come after the thing.
Quiero un café. | I want a coffee.
No quiero café. | I don’t want coffee. Just put no in front.
¿Quieres café? | Do you want coffee? Only your voice changes.
la casa blanca | the white house
# Talk about later, the easy way
> Voy a, plus any verb, means “I’m going to.”
Voy a comer. | I’m going to eat.
¿Vas a venir? | Are you going to come?
Vamos a ver. | We’re going to see. It also means “let’s see.”
# Say what you like
> It works backward: “coffee pleases me.”
Me gusta el café. | I like coffee.
Me gustan los gatos. | I like cats. It’s gustan when there’s more than one.
¿Te gusta? | Do you like it?`,
fr: `
# How it sounds
> The last letter is usually silent, and words run together. That’s why it sounds like one long word.
petit | small | puh-TEE
é, as in café | coffee | kah-FAY
ou, as in vous | you | voo
u, as in tu | you. Say “ee” with your lips in an “oo” | tew
oi, as in moi | me | mwah
an, on, in | say these through your nose | ahn, ohn, an
# Who’s doing it
je | I. It’s j’ before a vowel
tu | you, to a friend
il, elle | he, she
on | we, in everyday talk
nous | we
vous | you, to be polite or to a group
ils, elles | they
# “He” words and “she” words
> There’s no sure way to guess, so learn each noun with its little word.
le livre, les livres | the book, the books
la maison, les maisons | the house, the houses
l’ami | the friend. Before a vowel, it’s l’
un livre, une maison | a book, a house
des livres | some books
# The two verbs you need first
> Être is to be and avoir is to have. Some feelings use “have” in French.
Je suis américaine. | I’m American. A man says américain.
Tu es là ? | Are you there?
J’ai un chat. | I have a cat.
J’ai faim. | I’m hungry. It means “I have hunger.”
# Say no
> Wrap ne and pas around the verb. In everyday talk people drop the ne.
Je ne sais pas. | I don’t know.
Je sais pas. | I dunno.
Ce n’est pas grave. | It’s no big deal.
# Ask a question
> Three ways, from casual to fancy. They all mean “Are you coming?”
Tu viens ? | Just lift your voice at the end.
Est-ce que tu viens ? | Put est-ce que in front. It’s always safe.
Viens-tu ? | Flip the words. It’s more formal.
# Talk about later, the easy way
> Je vais, plus any verb, means “I’m going to.”
Je vais manger. | I’m going to eat.
On va partir. | We’re going to leave.`,
ru: `
# Letters you already know
> These look and sound the way you’d expect.
А, К, М, О, Т | a, k, m, o, t
мама | mom | MA-ma
кот | cat | kot
# Letters that trick you
> They look like English letters, but they sound different.
В | v
Е | ye
Н | n
Р | r, rolled a little
С | s
У | oo
Х | kh, like clearing your throat softly
ресторан | restaurant | ris-ta-RAN
# The new letters
Б, Г, Д, З | b, g, d, z
И, Й | ee, y
Л, П, Ф | l, p, f
Ж, Ш, Щ | zh, sh, shch
Ц, Ч | ts, ch
Э, Ё, Ю, Я | eh, yo, yu, ya
Ы | “ih,” said far back in your mouth
Ь, Ъ | no sound. Ь softens the letter before it, Ъ makes a tiny pause
# One sound trick
> If O isn’t the loud part of the word, it sounds like “ah.”
молоко | milk | ma-la-KO
хорошо | good, okay | kha-ra-SHO
# Who’s doing it
я | I | ya
ты | you, to a friend | ty
вы | you, to be polite or to a group | vy
он, она, оно | he, she, it | on, a-NA, a-NO
мы | we | my
они | they | a-NI
# The good news
> There’s no “a,” no “the,” and no “am,” “is” or “are.”
Я Анна. | I’m Anna. | ya AN-na
Это дом. | This is a house. | E-ta dom
Ты дома? | Are you home? Only your voice changes. | ty DO-ma
# He, she and it words
> Look at the last letter.
дом | house. Ends in a consonant, so it’s “he” | dom
книга | book. Ends in -а or -я, so it’s “she” | KNI-ga
окно | window. Ends in -о or -е, so it’s “it” | ak-NO
# “I have”
> You say “at me there is.”
У меня есть кот. | I have a cat. | u mi-NYA yest’ kot
У тебя есть время? | Do you have time? | u ti-BYA yest’ VRYE-mya
# Words change their endings
> The ending shows the job a word does in the sentence. Just notice it for now.
книга | a book | KNI-ga
Я читаю книгу. | I’m reading a book. | ya chi-TA-yu KNI-gu
# Verbs come in pairs
> One is for doing, one is for getting it done.
Я читал книгу. | I was reading a book. A woman says читала. | ya chi-TAL KNI-gu
Я прочитал книгу. | I finished the book. A woman says прочитала. | ya pra-chi-TAL KNI-gu`,
no: `
# How it sounds
> Three extra letters, and a few silent ones.
æ, as in lære | to learn. Like the a in “cat” | LAA-reh
ø, as in brød | bread. Like the u in “burn”, and the d is silent | bruh
å, as in på | on. Like “aw” | paw
j, as in ja | yes. Like an English y | yah
hv, as in hva | what. The h is silent | vah
kj, as in kjøpe | to buy. A soft, breathy h | HYUR-peh
# Who’s doing it
jeg | I | yai
du | you. It’s fine for almost everyone | doo
han, hun | he, she | hahn, hewn
vi | we | vee
dere | you all | DEH-reh
de | they | dee
# “The” goes on the end
> It’s like saying “car-the.” You may also hear ei for “she” words, but en always works for those.
en bil, bilen | a car, the car
et hus, huset | a house, the house
biler, bilene | cars, the cars
# The best news
> Verbs don’t change with the person. Learn one form and use it for everybody.
jeg er, du er, vi er | I am, you are, we are
jeg spiser, hun spiser | I eat, she eats
# Say no
> Ikke goes right after the verb.
Jeg snakker ikke norsk. | I don’t speak Norwegian.
Jeg vet ikke. | I don’t know.
# Ask a question
> Flip the first two words.
Du snakker norsk. | You speak Norwegian.
Snakker du norsk? | Do you speak Norwegian?
# The verb likes second place
> If you start with something else, the person moves behind the verb.
Jeg spiser fisk i dag. | I’m eating fish today.
I dag spiser jeg fisk. | Today I’m eating fish.
# Talk about later
> Use skal for plans and vil for wants.
Jeg skal spise. | I’m going to eat.
Jeg vil spise. | I want to eat.`,
uk: `
# Letters you already know
> These look and sound close to the way you’d expect.
А, Е, К, М, О, Т | a, e as in “bet”, k, m, o, t
мама | mom | MA-ma
так | yes | tak
# Letters that trick you
> They look like English letters, but they sound different.
В | v, and closer to w at the end of a word
І | ee
Н | n
Р | r, rolled a little
С | s
У | oo
Х | kh, like clearing your throat softly
кіт | cat | keet
# The new letters
Б, Д, З | b, d, z
Л, П, Ф | l, p, f
Г | a soft, breathy h
И | the short i in “bit”
Й | y, as in “boy”
Ж, Ш, Щ | zh, sh, shch
Ц, Ч | ts, ch
Є, Ї, Ю, Я | ye, yee, yu, ya
Ґ | a hard g, as in “go.” You won’t see it much
Ь | no sound. It softens the letter before it
сім’я | family. The ’ is a tiny pause | seem-YA
# It sounds the way it’s spelled
> Every O is a clear “oh,” even in the quiet parts of a word.
молоко | milk | mo-lo-KO
добре | good, okay | DOB-re
# Who’s doing it
я | I | ya
ти | you, to a friend | ti
ви | you, to be polite or to a group | vi
він, вона, воно | he, she, it | veen, vo-NA, vo-NO
ми | we | mi
вони | they | vo-NI
# The good news
> There’s no “a” and no “the,” and you usually skip “am,” “is” and “are.”
Я Анна. | I’m Anna. | ya AN-na
Це дім. | This is a house. | tse deem
Ти вдома? | Are you home? Only your voice changes. | ti VDO-ma
# He, she and it words
> Look at the last letter.
дім | house. Ends in a consonant, so it’s “he” | deem
книга | book. Ends in -а or -я, so it’s “she” | KNI-ha
вікно | window. Ends in -о or -е, so it’s “it” | veek-NO
# “I have”
> Two ways to say it, and people use both.
У мене є кіт. | I have a cat. It means “at me there is.” | oo ME-ne ye keet
Я маю час. | I have time. | ya MA-yoo chas
# Calling someone
> A name gets a new ending when you’re talking right to the person.
Мамо! | Mom! It’s мама when you talk about her. | MA-mo
Олено! | Olena! It’s Олена when you talk about her. | o-LE-no
# Words change their endings
> The ending shows the job a word does in the sentence. Just notice it for now.
книга | a book | KNI-ha
Я читаю книгу. | I’m reading a book. | ya chi-TA-yoo KNI-hoo
# Verbs come in pairs
> One is for doing, one is for getting it done.
Я читала книгу. | I was reading a book. A man says читав. | ya chi-TA-la KNI-hoo
Я прочитала книгу. | I finished the book. A man says прочитав. | ya pro-chi-TA-la KNI-hoo`
};

/* ---------- verbs. Every form here was checked against reference dictionaries ---------- */
const VERBS = {
es: `
ser|to be (what something is)|siendo|sido|soy eres es somos sois son|fui fuiste fue fuimos fuisteis fueron|era eras era éramos erais eran|seré serás será seremos seréis serán|sería serías sería seríamos seríais serían|sea seas sea seamos seáis sean
estar|to be (how or where)|estando|estado|estoy estás está estamos estáis están|estuve estuviste estuvo estuvimos estuvisteis estuvieron|estaba estabas estaba estábamos estabais estaban|estaré estarás estará estaremos estaréis estarán|estaría estarías estaría estaríamos estaríais estarían|esté estés esté estemos estéis estén
tener|to have|teniendo|tenido|tengo tienes tiene tenemos tenéis tienen|tuve tuviste tuvo tuvimos tuvisteis tuvieron|tenía tenías tenía teníamos teníais tenían|tendré tendrás tendrá tendremos tendréis tendrán|tendría tendrías tendría tendríamos tendríais tendrían|tenga tengas tenga tengamos tengáis tengan
ir|to go|yendo|ido|voy vas va vamos vais van|fui fuiste fue fuimos fuisteis fueron|iba ibas iba íbamos ibais iban|iré irás irá iremos iréis irán|iría irías iría iríamos iríais irían|vaya vayas vaya vayamos vayáis vayan
hacer|to do, to make|haciendo|hecho|hago haces hace hacemos hacéis hacen|hice hiciste hizo hicimos hicisteis hicieron|hacía hacías hacía hacíamos hacíais hacían|haré harás hará haremos haréis harán|haría harías haría haríamos haríais harían|haga hagas haga hagamos hagáis hagan
querer|to want, to love|queriendo|querido|quiero quieres quiere queremos queréis quieren|quise quisiste quiso quisimos quisisteis quisieron|quería querías quería queríamos queríais querían|querré querrás querrá querremos querréis querrán|querría querrías querría querríamos querríais querrían|quiera quieras quiera queramos queráis quieran
poder|to be able to, can|pudiendo|podido|puedo puedes puede podemos podéis pueden|pude pudiste pudo pudimos pudisteis pudieron|podía podías podía podíamos podíais podían|podré podrás podrá podremos podréis podrán|podría podrías podría podríamos podríais podrían|pueda puedas pueda podamos podáis puedan
decir|to say, to tell|diciendo|dicho|digo dices dice decimos decís dicen|dije dijiste dijo dijimos dijisteis dijeron|decía decías decía decíamos decíais decían|diré dirás dirá diremos diréis dirán|diría dirías diría diríamos diríais dirían|diga digas diga digamos digáis digan
hablar|to speak, to talk|hablando|hablado|hablo hablas habla hablamos habláis hablan|hablé hablaste habló hablamos hablasteis hablaron|hablaba hablabas hablaba hablábamos hablabais hablaban|hablaré hablarás hablará hablaremos hablaréis hablarán|hablaría hablarías hablaría hablaríamos hablaríais hablarían|hable hables hable hablemos habléis hablen
comer|to eat|comiendo|comido|como comes come comemos coméis comen|comí comiste comió comimos comisteis comieron|comía comías comía comíamos comíais comían|comeré comerás comerá comeremos comeréis comerán|comería comerías comería comeríamos comeríais comerían|coma comas coma comamos comáis coman
vivir|to live|viviendo|vivido|vivo vives vive vivimos vivís viven|viví viviste vivió vivimos vivisteis vivieron|vivía vivías vivía vivíamos vivíais vivían|viviré vivirás vivirá viviremos viviréis vivirán|viviría vivirías viviría viviríamos viviríais vivirían|viva vivas viva vivamos viváis vivan
ver|to see, to watch|viendo|visto|veo ves ve vemos veis ven|vi viste vio vimos visteis vieron|veía veías veía veíamos veíais veían|veré verás verá veremos veréis verán|vería verías vería veríamos veríais verían|vea veas vea veamos veáis vean
saber|to know (a fact)|sabiendo|sabido|sé sabes sabe sabemos sabéis saben|supe supiste supo supimos supisteis supieron|sabía sabías sabía sabíamos sabíais sabían|sabré sabrás sabrá sabremos sabréis sabrán|sabría sabrías sabría sabríamos sabríais sabrían|sepa sepas sepa sepamos sepáis sepan
dar|to give|dando|dado|doy das da damos dais dan|di diste dio dimos disteis dieron|daba dabas daba dábamos dabais daban|daré darás dará daremos daréis darán|daría darías daría daríamos daríais darían|dé des dé demos deis den
venir|to come|viniendo|venido|vengo vienes viene venimos venís vienen|vine viniste vino vinimos vinisteis vinieron|venía venías venía veníamos veníais venían|vendré vendrás vendrá vendremos vendréis vendrán|vendría vendrías vendría vendríamos vendríais vendrían|venga vengas venga vengamos vengáis vengan
leer|to read|leyendo|leído|leo lees lee leemos leéis leen|leí leíste leyó leímos leísteis leyeron|leía leías leía leíamos leíais leían|leeré leerás leerá leeremos leeréis leerán|leería leerías leería leeríamos leeríais leerían|lea leas lea leamos leáis lean
escribir|to write|escribiendo|escrito|escribo escribes escribe escribimos escribís escriben|escribí escribiste escribió escribimos escribisteis escribieron|escribía escribías escribía escribíamos escribíais escribían|escribiré escribirás escribirá escribiremos escribiréis escribirán|escribiría escribirías escribiría escribiríamos escribiríais escribirían|escriba escribas escriba escribamos escribáis escriban
dormir|to sleep|durmiendo|dormido|duermo duermes duerme dormimos dormís duermen|dormí dormiste durmió dormimos dormisteis durmieron|dormía dormías dormía dormíamos dormíais dormían|dormiré dormirás dormirá dormiremos dormiréis dormirán|dormiría dormirías dormiría dormiríamos dormiríais dormirían|duerma duermas duerma durmamos durmáis duerman
pensar|to think|pensando|pensado|pienso piensas piensa pensamos pensáis piensan|pensé pensaste pensó pensamos pensasteis pensaron|pensaba pensabas pensaba pensábamos pensabais pensaban|pensaré pensarás pensará pensaremos pensaréis pensarán|pensaría pensarías pensaría pensaríamos pensaríais pensarían|piense pienses piense pensemos penséis piensen
trabajar|to work|trabajando|trabajado|trabajo trabajas trabaja trabajamos trabajáis trabajan|trabajé trabajaste trabajó trabajamos trabajasteis trabajaron|trabajaba trabajabas trabajaba trabajábamos trabajabais trabajaban|trabajaré trabajarás trabajará trabajaremos trabajaréis trabajarán|trabajaría trabajarías trabajaría trabajaríamos trabajaríais trabajarían|trabaje trabajes trabaje trabajemos trabajéis trabajen
comprar|to buy|comprando|comprado|compro compras compra compramos compráis compran|compré compraste compró compramos comprasteis compraron|compraba comprabas compraba comprábamos comprabais compraban|compraré comprarás comprará compraremos compraréis comprarán|compraría comprarías compraría compraríamos compraríais comprarían|compre compres compre compremos compréis compren
necesitar|to need|necesitando|necesitado|necesito necesitas necesita necesitamos necesitáis necesitan|necesité necesitaste necesitó necesitamos necesitasteis necesitaron|necesitaba necesitabas necesitaba necesitábamos necesitabais necesitaban|necesitaré necesitarás necesitará necesitaremos necesitaréis necesitarán|necesitaría necesitarías necesitaría necesitaríamos necesitaríais necesitarían|necesite necesites necesite necesitemos necesitéis necesiten
aprender|to learn|aprendiendo|aprendido|aprendo aprendes aprende aprendemos aprendéis aprenden|aprendí aprendiste aprendió aprendimos aprendisteis aprendieron|aprendía aprendías aprendía aprendíamos aprendíais aprendían|aprenderé aprenderás aprenderá aprenderemos aprenderéis aprenderán|aprendería aprenderías aprendería aprenderíamos aprenderíais aprenderían|aprenda aprendas aprenda aprendamos aprendáis aprendan
amar|to love (deeply)|amando|amado|amo amas ama amamos amáis aman|amé amaste amó amamos amasteis amaron|amaba amabas amaba amábamos amabais amaban|amaré amarás amará amaremos amaréis amarán|amaría amarías amaría amaríamos amaríais amarían|ame ames ame amemos améis amen
beber|to drink|bebiendo|bebido|bebo bebes bebe bebemos bebéis beben|bebí bebiste bebió bebimos bebisteis bebieron|bebía bebías bebía bebíamos bebíais bebían|beberé beberás beberá beberemos beberéis beberán|bebería beberías bebería beberíamos beberíais beberían|beba bebas beba bebamos bebáis beban
conocer|to know (a person or place)|conociendo|conocido|conozco conoces conoce conocemos conocéis conocen|conocí conociste conoció conocimos conocisteis conocieron|conocía conocías conocía conocíamos conocíais conocían|conoceré conocerás conocerá conoceremos conoceréis conocerán|conocería conocerías conocería conoceríamos conoceríais conocerían|conozca conozcas conozca conozcamos conozcáis conozcan`,
fr: `
être|to be|été|a|suis es est sommes êtes sont|étais étais était étions étiez étaient|serai seras sera serons serez seront|serais serais serait serions seriez seraient|sois sois soit soyons soyez soient
avoir|to have|eu|a|ai as a avons avez ont|avais avais avait avions aviez avaient|aurai auras aura aurons aurez auront|aurais aurais aurait aurions auriez auraient|aie aies ait ayons ayez aient
aller|to go|allé|e|vais vas va allons allez vont|allais allais allait allions alliez allaient|irai iras ira irons irez iront|irais irais irait irions iriez iraient|aille ailles aille allions alliez aillent
faire|to do, to make|fait|a|fais fais fait faisons faites font|faisais faisais faisait faisions faisiez faisaient|ferai feras fera ferons ferez feront|ferais ferais ferait ferions feriez feraient|fasse fasses fasse fassions fassiez fassent
vouloir|to want|voulu|a|veux veux veut voulons voulez veulent|voulais voulais voulait voulions vouliez voulaient|voudrai voudras voudra voudrons voudrez voudront|voudrais voudrais voudrait voudrions voudriez voudraient|veuille veuilles veuille voulions vouliez veuillent
pouvoir|to be able to, can|pu|a|peux peux peut pouvons pouvez peuvent|pouvais pouvais pouvait pouvions pouviez pouvaient|pourrai pourras pourra pourrons pourrez pourront|pourrais pourrais pourrait pourrions pourriez pourraient|puisse puisses puisse puissions puissiez puissent
dire|to say, to tell|dit|a|dis dis dit disons dites disent|disais disais disait disions disiez disaient|dirai diras dira dirons direz diront|dirais dirais dirait dirions diriez diraient|dise dises dise disions disiez disent
parler|to speak, to talk|parlé|a|parle parles parle parlons parlez parlent|parlais parlais parlait parlions parliez parlaient|parlerai parleras parlera parlerons parlerez parleront|parlerais parlerais parlerait parlerions parleriez parleraient|parle parles parle parlions parliez parlent
manger|to eat|mangé|a|mange manges mange mangeons mangez mangent|mangeais mangeais mangeait mangions mangiez mangeaient|mangerai mangeras mangera mangerons mangerez mangeront|mangerais mangerais mangerait mangerions mangeriez mangeraient|mange manges mange mangions mangiez mangent
finir|to finish|fini|a|finis finis finit finissons finissez finissent|finissais finissais finissait finissions finissiez finissaient|finirai finiras finira finirons finirez finiront|finirais finirais finirait finirions finiriez finiraient|finisse finisses finisse finissions finissiez finissent
voir|to see|vu|a|vois vois voit voyons voyez voient|voyais voyais voyait voyions voyiez voyaient|verrai verras verra verrons verrez verront|verrais verrais verrait verrions verriez verraient|voie voies voie voyions voyiez voient
savoir|to know (a fact)|su|a|sais sais sait savons savez savent|savais savais savait savions saviez savaient|saurai sauras saura saurons saurez sauront|saurais saurais saurait saurions sauriez sauraient|sache saches sache sachions sachiez sachent
prendre|to take|pris|a|prends prends prend prenons prenez prennent|prenais prenais prenait prenions preniez prenaient|prendrai prendras prendra prendrons prendrez prendront|prendrais prendrais prendrait prendrions prendriez prendraient|prenne prennes prenne prenions preniez prennent
venir|to come|venu|e|viens viens vient venons venez viennent|venais venais venait venions veniez venaient|viendrai viendras viendra viendrons viendrez viendront|viendrais viendrais viendrait viendrions viendriez viendraient|vienne viennes vienne venions veniez viennent
lire|to read|lu|a|lis lis lit lisons lisez lisent|lisais lisais lisait lisions lisiez lisaient|lirai liras lira lirons lirez liront|lirais lirais lirait lirions liriez liraient|lise lises lise lisions lisiez lisent
écrire|to write|écrit|a|écris écris écrit écrivons écrivez écrivent|écrivais écrivais écrivait écrivions écriviez écrivaient|écrirai écriras écrira écrirons écrirez écriront|écrirais écrirais écrirait écririons écririez écriraient|écrive écrives écrive écrivions écriviez écrivent
dormir|to sleep|dormi|a|dors dors dort dormons dormez dorment|dormais dormais dormait dormions dormiez dormaient|dormirai dormiras dormira dormirons dormirez dormiront|dormirais dormirais dormirait dormirions dormiriez dormiraient|dorme dormes dorme dormions dormiez dorment
boire|to drink|bu|a|bois bois boit buvons buvez boivent|buvais buvais buvait buvions buviez buvaient|boirai boiras boira boirons boirez boiront|boirais boirais boirait boirions boiriez boiraient|boive boives boive buvions buviez boivent
devoir|to have to, must|dû|a|dois dois doit devons devez doivent|devais devais devait devions deviez devaient|devrai devras devra devrons devrez devront|devrais devrais devrait devrions devriez devraient|doive doives doive devions deviez doivent
aimer|to like, to love|aimé|a|aime aimes aime aimons aimez aiment|aimais aimais aimait aimions aimiez aimaient|aimerai aimeras aimera aimerons aimerez aimeront|aimerais aimerais aimerait aimerions aimeriez aimeraient|aime aimes aime aimions aimiez aiment
travailler|to work|travaillé|a|travaille travailles travaille travaillons travaillez travaillent|travaillais travaillais travaillait travaillions travailliez travaillaient|travaillerai travailleras travaillera travaillerons travaillerez travailleront|travaillerais travaillerais travaillerait travaillerions travailleriez travailleraient|travaille travailles travaille travaillions travailliez travaillent
acheter|to buy|acheté|a|achète achètes achète achetons achetez achètent|achetais achetais achetait achetions achetiez achetaient|achèterai achèteras achètera achèterons achèterez achèteront|achèterais achèterais achèterait achèterions achèteriez achèteraient|achète achètes achète achetions achetiez achètent
comprendre|to understand|compris|a|comprends comprends comprend comprenons comprenez comprennent|comprenais comprenais comprenait comprenions compreniez comprenaient|comprendrai comprendras comprendra comprendrons comprendrez comprendront|comprendrais comprendrais comprendrait comprendrions comprendriez comprendraient|comprenne comprennes comprenne comprenions compreniez comprennent
apprendre|to learn|appris|a|apprends apprends apprend apprenons apprenez apprennent|apprenais apprenais apprenait apprenions appreniez apprenaient|apprendrai apprendras apprendra apprendrons apprendrez apprendront|apprendrais apprendrais apprendrait apprendrions apprendriez apprendraient|apprenne apprennes apprenne apprenions appreniez apprennent
vivre|to live|vécu|a|vis vis vit vivons vivez vivent|vivais vivais vivait vivions viviez vivaient|vivrai vivras vivra vivrons vivrez vivront|vivrais vivrais vivrait vivrions vivriez vivraient|vive vives vive vivions viviez vivent
connaître|to know (a person or place)|connu|a|connais connais connaît connaissons connaissez connaissent|connaissais connaissais connaissait connaissions connaissiez connaissaient|connaîtrai connaîtras connaîtra connaîtrons connaîtrez connaîtront|connaîtrais connaîtrais connaîtrait connaîtrions connaîtriez connaîtraient|connaisse connaisses connaisse connaissions connaissiez connaissent`,
ru: `
быть|to be|||был была было были|будь|=|буду будешь будет будем будете будут
говорить|to speak, to say|ga-va-RIT’|говорю говоришь говорит говорим говорите говорят|говорил говорила говорило говорили|говори|сказать (to say it, once)|скажу скажешь скажет скажем скажете скажут
знать|to know|znat’|знаю знаешь знает знаем знаете знают|знал знала знало знали|знай|узнать (to find out)|узнаю узнаешь узнает узнаем узнаете узнают
хотеть|to want|kha-TYET’|хочу хочешь хочет хотим хотите хотят|хотел хотела хотело хотели|||
идти|to go (on foot)|it-TI|иду идёшь идёт идём идёте идут|шёл шла шло шли|иди|пойти (to set off)|пойду пойдёшь пойдёт пойдём пойдёте пойдут
делать|to do, to make|DYE-lat’|делаю делаешь делает делаем делаете делают|делал делала делало делали|делай|сделать|сделаю сделаешь сделает сделаем сделаете сделают
читать|to read|chi-TAT’|читаю читаешь читает читаем читаете читают|читал читала читало читали|читай|прочитать|прочитаю прочитаешь прочитает прочитаем прочитаете прочитают
писать|to write|pi-SAT’|пишу пишешь пишет пишем пишете пишут|писал писала писало писали|пиши|написать|напишу напишешь напишет напишем напишете напишут
есть|to eat|yest’|ем ешь ест едим едите едят|ел ела ело ели|ешь|съесть|съем съешь съест съедим съедите съедят
пить|to drink|pit’|пью пьёшь пьёт пьём пьёте пьют|пил пила пило пили|пей|выпить|выпью выпьешь выпьет выпьем выпьете выпьют
видеть|to see|VI-dyet’|вижу видишь видит видим видите видят|видел видела видело видели||увидеть|увижу увидишь увидит увидим увидите увидят
любить|to love, to like|lyu-BIT’|люблю любишь любит любим любите любят|любил любила любило любили|люби|полюбить (to fall in love with)|полюблю полюбишь полюбит полюбим полюбите полюбят
работать|to work|ra-BO-tat’|работаю работаешь работает работаем работаете работают|работал работала работало работали|работай|поработать (for a while)|поработаю поработаешь поработает поработаем поработаете поработают
жить|to live|zhit’|живу живёшь живёт живём живёте живут|жил жила жило жили|живи||
понимать|to understand|pa-ni-MAT’|понимаю понимаешь понимает понимаем понимаете понимают|понимал понимала понимало понимали||понять|пойму поймёшь поймёт поймём поймёте поймут
спать|to sleep|spat’|сплю спишь спит спим спите спят|спал спала спало спали|спи|поспать (for a while)|посплю поспишь поспит поспим поспите поспят
мочь|to be able to, can|moch|могу можешь может можем можете могут|мог могла могло могли||смочь|смогу сможешь сможет сможем сможете смогут
думать|to think|DU-mat’|думаю думаешь думает думаем думаете думают|думал думала думало думали|думай|подумать|подумаю подумаешь подумает подумаем подумаете подумают
покупать|to buy|pa-ku-PAT’|покупаю покупаешь покупает покупаем покупаете покупают|покупал покупала покупало покупали|покупай|купить|куплю купишь купит купим купите купят
помогать|to help|pa-ma-GAT’|помогаю помогаешь помогает помогаем помогаете помогают|помогал помогала помогало помогали|помогай|помочь|помогу поможешь поможет поможем поможете помогут
давать|to give|da-VAT’|даю даёшь даёт даём даёте дают|давал давала давало давали|давай|дать|дам дашь даст дадим дадите дадут
смотреть|to watch, to look|sma-TRYET’|смотрю смотришь смотрит смотрим смотрите смотрят|смотрел смотрела смотрело смотрели|смотри|посмотреть|посмотрю посмотришь посмотрит посмотрим посмотрите посмотрят`,
no: `
være|to be|er|var|vært|vær
ha|to have|har|hadde|hatt|ha
gå|to go, to walk|går|gikk|gått|gå
komme|to come|kommer|kom|kommet|kom
si|to say|sier|sa|sagt|si
gjøre|to do|gjør|gjorde|gjort|gjør
se|to see|ser|så|sett|se
vite|to know (a fact)|vet|visste|visst|
kunne|to be able to, can|kan|kunne|kunnet|
ville|to want to|vil|ville|villet|
måtte|to have to, must|må|måtte|måttet|
snakke|to talk, to speak|snakker|snakket|snakket|snakk
spise|to eat|spiser|spiste|spist|spis
drikke|to drink|drikker|drakk|drukket|drikk
sove|to sleep|sover|sov|sovet|sov
lese|to read|leser|leste|lest|les
skrive|to write|skriver|skrev|skrevet|skriv
elske|to love|elsker|elsket|elsket|elsk
like|to like|liker|likte|likt|lik
jobbe|to work|jobber|jobbet|jobbet|jobb
kjøpe|to buy|kjøper|kjøpte|kjøpt|kjøp
reise|to travel|reiser|reiste|reist|reis
hjelpe|to help|hjelper|hjalp|hjulpet|hjelp
bo|to live (somewhere)|bor|bodde|bodd|bo
lære|to learn, to teach|lærer|lærte|lært|lær
gi|to give|gir|ga|gitt|gi
ta|to take|tar|tok|tatt|ta
forstå|to understand|forstår|forsto|forstått|forstå
tenke|to think|tenker|tenkte|tenkt|tenk`,
uk: `
бути|to be|BOO-ti||був була було були|будь будьте|=|буду будеш буде будемо будете будуть
говорити|to speak, to say|ho-vo-RI-ti|говорю говориш говорить говоримо говорите говорять|говорив говорила говорило говорили|говори говоріть|сказати (to say it, once)|скажу скажеш скаже скажемо скажете скажуть
знати|to know|ZNA-ti|знаю знаєш знає знаємо знаєте знають|знав знала знало знали|знай знайте|дізнатися (to find out)|дізнаюся дізнаєшся дізнається дізнаємося дізнаєтеся дізнаються
хотіти|to want|kho-TEE-ti|хочу хочеш хоче хочемо хочете хочуть|хотів хотіла хотіло хотіли|||
йти|to go (on foot)|y-TI|йду йдеш йде йдемо йдете йдуть|йшов йшла йшло йшли|йди йдіть|піти (to set off)|піду підеш піде підемо підете підуть
робити|to do, to make|ro-BI-ti|роблю робиш робить робимо робите роблять|робив робила робило робили|роби робіть|зробити|зроблю зробиш зробить зробимо зробите зроблять
читати|to read|chi-TA-ti|читаю читаєш читає читаємо читаєте читають|читав читала читало читали|читай читайте|прочитати|прочитаю прочитаєш прочитає прочитаємо прочитаєте прочитають
писати|to write|pi-SA-ti|пишу пишеш пише пишемо пишете пишуть|писав писала писало писали|пиши пишіть|написати|напишу напишеш напише напишемо напишете напишуть
їсти|to eat|YEES-ti|їм їси їсть їмо їсте їдять|їв їла їло їли|їж їжте|з’їсти|з’їм з’їси з’їсть з’їмо з’їсте з’їдять
пити|to drink|PI-ti|п’ю п’єш п’є п’ємо п’єте п’ють|пив пила пило пили|пий пийте|випити|вип’ю вип’єш вип’є вип’ємо вип’єте вип’ють
бачити|to see|BA-chi-ti|бачу бачиш бачить бачимо бачите бачать|бачив бачила бачило бачили||побачити|побачу побачиш побачить побачимо побачите побачать
любити|to love, to like|lyoo-BI-ti|люблю любиш любить любимо любите люблять|любив любила любило любили|люби любіть|полюбити (to fall in love with)|полюблю полюбиш полюбить полюбимо полюбите полюблять
працювати|to work|pra-tsyoo-VA-ti|працюю працюєш працює працюємо працюєте працюють|працював працювала працювало працювали|працюй працюйте|попрацювати (for a while)|попрацюю попрацюєш попрацює попрацюємо попрацюєте попрацюють
жити|to live|ZHI-ti|живу живеш живе живемо живете живуть|жив жила жило жили|живи живіть||
розуміти|to understand|ro-zoo-MEE-ti|розумію розумієш розуміє розуміємо розумієте розуміють|розумів розуміла розуміло розуміли||зрозуміти|зрозумію зрозумієш зрозуміє зрозуміємо зрозумієте зрозуміють
спати|to sleep|SPA-ti|сплю спиш спить спимо спите сплять|спав спала спало спали|спи спіть|поспати (for a while)|посплю поспиш поспить поспимо поспите посплять
могти|to be able to, can|moh-TI|можу можеш може можемо можете можуть|міг могла могло могли||змогти|зможу зможеш зможе зможемо зможете зможуть
думати|to think|DOO-ma-ti|думаю думаєш думає думаємо думаєте думають|думав думала думало думали|думай думайте|подумати|подумаю подумаєш подумає подумаємо подумаєте подумають
купувати|to buy|koo-poo-VA-ti|купую купуєш купує купуємо купуєте купують|купував купувала купувало купували|купуй купуйте|купити|куплю купиш купить купимо купите куплять
допомагати|to help|do-po-ma-HA-ti|допомагаю допомагаєш допомагає допомагаємо допомагаєте допомагають|допомагав допомагала допомагало допомагали|допомагай допомагайте|допомогти|допоможу допоможеш допоможе допоможемо допоможете допоможуть
давати|to give|da-VA-ti|даю даєш дає даємо даєте дають|давав давала давало давали|давай давайте|дати|дам даси дасть дамо дасте дадуть
дивитися|to watch, to look|di-VI-ti-sya|дивлюся дивишся дивиться дивимося дивитеся дивляться|дивився дивилася дивилося дивилися|дивися дивіться|подивитися|подивлюся подивишся подивиться подивимося подивитеся подивляться`
};

const blocks = t => t.trim().split(/\n(?=# )/).map(b => { const [h, ...L] = b.split('\n'); return [h.slice(2).trim(), L]; }), COL = { es: 1, fr: 2, ru: 3, no: 5, uk: 6 }, SND = { ru: 4, uk: 7 }, PC = { es: 1, fr: 3, ru: 5, no: 7, uk: 9 };
export const themes = c => blocks(WORDS).map(([name, L]) => ({ name, words: L.map(l => { const x = cut(l); return { id: x[0], en: x[0], t: x[COL[c]], say: x[SND[c]] || '' }; }) }));
export const phrases = c => blocks(PHRASES).map(([name, L]) => ({ name, list: L.map(l => { const x = cut(l); return { id: 'p:' + x[0], en: x[0], t: c === 'fr' ? nb(x[PC.fr]) : x[PC[c]], say: x[PC[c] + 1] }; }) }));
export const basics = c => blocks(BASICS[c]).map(([name, L]) => ({ name, tip: L.filter(l => l[0] === '>').map(l => l.slice(2)).join(' '), rows: L.filter(l => l[0] !== '>').map(l => { const x = cut(l); return { t: c === 'fr' ? nb(x[0]) : x[0], en: x[1] || '', say: x[2] || '' }; }) }));

/* ---------- a verb, laid out ---------- */
const WHO = { es: ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros (Spain)', 'ellos / ustedes'], fr: ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles'], ru: ['я', 'ты', 'он / она', 'мы', 'вы', 'они'], uk: ['я', 'ти', 'він / вона', 'ми', 'ви', 'вони'] };
const AV = 'ai as a avons avez ont'.split(' '), ET = 'suis es est sommes êtes sont'.split(' '), BU = { ru: 'буду будешь будет будем будете будут'.split(' '), uk: 'буду будеш буде будемо будете будуть'.split(' ') }, TO = { ru: ['ты', 'вы'], uk: ['ти', 'ви'] }, PAST = { ru: ['он', 'она', 'оно', 'они'], uk: ['він', 'вона', 'воно', 'вони'] };
const mk = (c, name, hint, forms, who = WHO[c]) => ({ name, hint, rows: forms.map((f, i) => [who[i], f]) });
export const verbList = c => VERBS[c].trim().split('\n').map(l => { const [v, m] = l.split('|'); return { v, m }; });
export function verbTable(c, v) {
  const l = VERBS[c].trim().split('\n').find(x => x.startsWith(v + '|')); if (!l) return null; const x = l.split('|'), w = s => s ? s.split(' ') : [];
  if (c === 'es') return { verb: x[0], means: x[1], tip: `Doing it: ${x[2]}. Have done it: he ${x[3]}.`, tenses: [['Present', 'now, or usually'], ['Past', 'done and finished'], ['Used to', 'used to, or was doing'], ['Future', 'will'], ['Would', 'would'], ['Subjunctive', 'after quiero que, espero que']].map(([n, h], i) => mk(c, n, h, w(x[4 + i]))) };
  if (c === 'fr') { const [p, imp, fut, con, sub] = x.slice(4).map(w), pp = x[2], past = x[3] === 'e' ? ['(e)', '(e)', '(e)', '(e)s', '(e)(s)', '(e)s'].map((s, i) => ET[i] + ' ' + pp + s) : AV.map(a => a + ' ' + pp); return { verb: x[0], means: x[1], tip: x[3] === 'e' ? 'In the past it uses être, so add an e if a woman did it.' : '', tenses: [mk(c, 'Present', 'now, or usually', p), mk(c, 'Past', 'done and finished', past), mk(c, 'Used to', 'used to, or was doing', imp), mk(c, 'Future', 'will', fut), mk(c, 'Would', 'would', con), mk(c, 'Subjunctive', 'after il faut que', sub)] }; }
  if (c === 'ru' || c === 'uk') { const be = x[0] === 'быть' || x[0] === 'бути', T = [], im = w(x[5]); if (x[3]) T.push(mk(c, 'Present', 'now, or usually', w(x[3]))); T.push(mk(c, 'Past', 'it follows he, she, it or they', w(x[4]), PAST[c])); T.push(mk(c, 'Future', 'will be doing', be ? BU[c] : BU[c].map(b => b + ' ' + x[0]))); if (x[7] && !be) T.push(mk(c, 'Once and done', 'with ' + x[6], w(x[7]))); if (x[5]) T.push(mk(c, 'Command', 'to a friend, then to be polite', [im[0], im[1] || im[0] + 'те'], TO[c])); return { verb: x[0], say: x[2], means: x[1], tip: be ? c === 'uk' ? 'In the present it’s є for everybody, and people often leave it out: Я Анна means “I am Anna.”' : 'In the present you just leave it out: Я Анна means “I am Anna.”' : '', tenses: T }; }
  const [inf, m, pr, pa, pp, im] = x; return { verb: 'å ' + inf, means: m, tip: 'The same form works for I, you, we and everybody else.', tenses: [{ name: 'One form for everybody', hint: '', rows: [['now', pr], ['before', pa], ['have done', 'har ' + pp], ['will', 'skal ' + inf], ...(im ? [['command', im + '!']] : [])] }] };
}
/* Russian and Ukrainian in our letters, for reading along (it doesn’t show which part is loud) */
const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '’', э: 'e', ю: 'yu', я: 'ya' };
const LUK = { ...LAT, г: 'h', ґ: 'g', е: 'e', є: 'ye', и: 'i', і: 'ee', ї: 'yee', у: 'oo', ю: 'yoo', '’': '' };
export const latin = (s, l) => l === 'uk' ? [...s.toLowerCase()].map(c => LUK[c] ?? c).join('') : [...s.toLowerCase()].map((c, i, a) => c === 'е' && i && !'аеёиоуыэюяьъ '.includes(a[i - 1]) ? 'e' : LAT[c] ?? c).join('');
