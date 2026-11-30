# -*- coding: utf-8 -*-
# R38: consejo «si ninguno te queda cerca» en las páginas de necesidad con menos de 5 sitios con nombre
H = {'en': 'If none of these is near you', 'es': 'Si ninguno te queda cerca', 'fr': 'Si aucun n’est près de toi',
     'pt': 'Se nenhum estiver perto', 'ru': 'Если рядом ничего нет', 'uk': 'Якщо поруч нічого немає', 'ar': 'إذا لم يكن أيٌّ منها قريبًا منك'}
T = {
'en': {
 'hygiene': 'Free showers are often inside day centres for homeless people and some night shelters, even when the map does not show them. Public swimming pools and sports centres usually have showers for a small fee, and some beaches have free ones. Social services can tell you where to go.',
 'shelter': 'Beds fill up early, so call before you walk there. In most countries a place in a shelter is given by social services or an emergency social helpline, and in winter many cities open extra places when it is very cold. If you are in danger tonight, call the emergency number above.',
 'food': 'Food banks often ask for a referral from social services, but soup kitchens, day centres and places of worship usually serve a hot meal with no papers. Ask social services or a day centre where to eat today.',
 'health': 'In an emergency, go to a hospital emergency department: in most countries they must treat you, with or without papers or insurance. For everything else, ask at the nearest public health centre or a pharmacy; many cities also have free clinics run by charities.',
 'social': 'If there is no office near you, the town hall or council can tell you which social services office covers your address. Day centres and charities can also help with papers and benefits.'},
'es': {
 'hygiene': 'Muchas duchas gratis están dentro de centros de día para personas sin hogar y de algunos albergues, aunque el mapa no las muestre. Las piscinas y polideportivos municipales suelen tener ducha por poco dinero, y algunas playas tienen duchas gratis. En servicios sociales te dicen adónde ir.',
 'shelter': 'Las plazas se llenan pronto: llama antes de ir. En casi todos los países la plaza en un albergue la dan los servicios sociales o el teléfono de emergencia social, y en invierno muchas ciudades abren plazas extra cuando hace mucho frío. Si esta noche estás en peligro, llama al número de emergencias de arriba.',
 'food': 'Los bancos de alimentos suelen pedir derivación de servicios sociales, pero los comedores sociales, los centros de día y las parroquias suelen dar comida caliente sin papeles. Pregunta en servicios sociales o en un centro de día dónde comer hoy.',
 'health': 'En una urgencia, ve a las urgencias de un hospital: en la mayoría de los países tienen que atenderte, con o sin papeles o seguro. Para lo demás, pregunta en el centro de salud público más cercano o en una farmacia; en muchas ciudades hay además consultas gratuitas de ONG.',
 'social': 'Si no hay una oficina cerca, en el ayuntamiento te dicen qué centro de servicios sociales te corresponde según donde vivas o duermas. Los centros de día y las ONG también ayudan con papeles y ayudas.'},
'fr': {
 'hygiene': 'Beaucoup de douches gratuites se trouvent dans les accueils de jour pour personnes sans abri et dans certains centres d’hébergement, même si la carte ne les montre pas. Les piscines et gymnases municipaux ont souvent des douches pour un petit prix, et certaines plages ont des douches gratuites. Les services sociaux peuvent te dire où aller.',
 'shelter': 'Les places partent vite : appelle avant d’y aller. Dans la plupart des pays, une place en hébergement est donnée par les services sociaux ou un numéro d’urgence sociale (le 115 en France), et en hiver beaucoup de villes ouvrent des places en plus quand il fait très froid. Si tu es en danger cette nuit, appelle le numéro d’urgence ci-dessus.',
 'food': 'Les banques alimentaires demandent souvent une orientation des services sociaux, mais les restos solidaires, les accueils de jour et les lieux de culte servent souvent un repas chaud sans papiers. Demande aux services sociaux ou à un accueil de jour où manger aujourd’hui.',
 'health': 'En cas d’urgence, va aux urgences d’un hôpital : dans la plupart des pays, elles doivent te soigner, avec ou sans papiers ni assurance. Pour le reste, demande au centre de santé public le plus proche ou dans une pharmacie ; beaucoup de villes ont aussi des consultations gratuites d’associations.',
 'social': 'S’il n’y a pas de bureau près de toi, la mairie peut te dire quel service social s’occupe de ton adresse. Les accueils de jour et les associations aident aussi pour les papiers et les aides.'},
'pt': {
 'hygiene': 'Muitos banhos gratuitos ficam em centros de dia para pessoas em situação de rua e em alguns abrigos, mesmo que o mapa não os mostre. Piscinas e centros desportivos municipais costumam ter chuveiro por pouco dinheiro, e algumas praias têm chuveiros grátis. A assistência social pode indicar onde ir.',
 'shelter': 'As vagas acabam cedo: ligue antes de ir. Na maioria dos países, a vaga num abrigo é dada pela assistência social ou por uma linha de emergência social, e no inverno muitas cidades abrem vagas extra quando faz muito frio. Se estiver em perigo esta noite, ligue para o número de emergência acima.',
 'food': 'Os bancos alimentares costumam pedir encaminhamento da assistência social, mas restaurantes populares, centros de dia e igrejas costumam dar uma refeição quente sem documentos. Pergunte na assistência social ou num centro de dia onde comer hoje.',
 'health': 'Numa emergência, vá às urgências de um hospital: na maioria dos países têm de o atender, com ou sem documentos ou seguro. Para o resto, pergunte no centro de saúde público mais próximo ou numa farmácia; muitas cidades têm também consultas gratuitas de ONG.',
 'social': 'Se não houver um posto perto, a câmara municipal ou a prefeitura diz qual o serviço de assistência social da sua zona. Centros de dia e ONG também ajudam com documentos e apoios.'},
'ru': {
 'hygiene': 'Бесплатный душ часто есть в дневных центрах для бездомных и в некоторых ночлежках, даже если на карте его не видно. В городских бассейнах и спортивных центрах обычно можно помыться за небольшую плату. Соцслужба подскажет, куда пойти.',
 'shelter': 'Места быстро заканчиваются — позвоните заранее. Почти везде место в приюте даёт соцслужба или социальная горячая линия, а зимой многие города в сильные морозы открывают дополнительные места. Если вам сегодня ночью угрожает опасность, звоните по номеру экстренной помощи выше.',
 'food': 'Продуктовые банки часто просят направление от соцслужбы, но благотворительные столовые, дневные центры и храмы обычно кормят горячей едой без документов. Спросите в соцслужбе или дневном центре, где поесть сегодня.',
 'health': 'В экстренном случае идите в приёмное отделение больницы: в большинстве стран там обязаны помочь, с документами или без, со страховкой или без. В остальных случаях спросите в ближайшей государственной поликлинике или аптеке; во многих городах есть бесплатные приёмы благотворительных организаций.',
 'social': 'Если рядом нет отделения, в администрации города подскажут, какая соцслужба отвечает за ваш адрес. Дневные центры и благотворительные организации тоже помогают с документами и пособиями.'},
'uk': {
 'hygiene': 'Безкоштовний душ часто є в денних центрах для безхатніх людей і в деяких нічліжках, навіть якщо на мапі його не видно. У міських басейнах і спортивних центрах зазвичай можна помитися за невелику плату. Соціальна служба підкаже, куди піти.',
 'shelter': 'Місця швидко закінчуються — зателефонуйте заздалегідь. Майже скрізь місце в притулку дає соціальна служба або соціальна гаряча лінія, а взимку багато міст у сильні морози відкривають додаткові місця. Якщо вам сьогодні вночі загрожує небезпека, телефонуйте на номер екстреної допомоги вище.',
 'food': 'Продуктові банки часто просять направлення від соціальної служби, але благодійні їдальні, денні центри та храми зазвичай дають гарячу їжу без документів. Запитайте в соціальній службі чи денному центрі, де поїсти сьогодні.',
 'health': 'У невідкладному випадку йдіть до приймального відділення лікарні: у більшості країн там зобов’язані допомогти, з документами чи без, зі страховкою чи без. В інших випадках запитайте в найближчій державній поліклініці чи аптеці; у багатьох містах є безкоштовні прийоми благодійних організацій.',
 'social': 'Якщо поруч немає відділення, у міській раді підкажуть, яка соціальна служба відповідає за вашу адресу. Денні центри й благодійні організації теж допомагають із документами та виплатами.'},
'ar': {
 'hygiene': 'كثير من الدشّات المجانية موجودة داخل المراكز النهارية للأشخاص بلا مأوى وفي بعض دور الإيواء، حتى لو لم تظهر على الخريطة. وفي المسابح والمراكز الرياضية البلدية غالبًا دشّات مقابل مبلغ بسيط. يمكن للخدمات الاجتماعية أن تدلّك إلى أين تذهب.',
 'shelter': 'تمتلئ الأماكن بسرعة، فاتصل قبل أن تذهب. في معظم البلدان تتولّى الخدمات الاجتماعية أو خط الطوارئ الاجتماعية توفير مكان في دار إيواء، وفي الشتاء تفتح مدن كثيرة أماكن إضافية عند البرد الشديد. إذا كنت في خطر الليلة، فاتصل برقم الطوارئ أعلاه.',
 'food': 'غالبًا ما تطلب بنوك الطعام إحالة من الخدمات الاجتماعية، لكن المطاعم الخيرية والمراكز النهارية ودور العبادة تقدّم عادةً وجبة ساخنة دون أوراق. اسأل الخدمات الاجتماعية أو مركزًا نهاريًا أين تأكل اليوم.',
 'health': 'في حالة الطوارئ اذهب إلى قسم الطوارئ في المستشفى: في معظم البلدان عليهم أن يعالجوك، بأوراق أو بدونها، بتأمين أو بدونه. ولغير ذلك اسأل في أقرب مركز صحي عام أو صيدلية؛ وفي مدن كثيرة عيادات مجانية تديرها جمعيات خيرية.',
 'social': 'إذا لم يكن هناك مكتب قريب، فالبلدية تخبرك أيّ مكتب للخدمات الاجتماعية مسؤول عن عنوانك. وتساعد المراكز النهارية والجمعيات الخيرية أيضًا في الأوراق والمساعدات.'},
}
# R39: polaco, rumano, persa y urdu
H.update({'pl': 'Jeśli nic z tego nie jest blisko', 'ro': 'Dacă niciunul nu e aproape', 'fa': 'اگر هیچ‌کدام نزدیکت نیست', 'ur': 'اگر ان میں سے کوئی بھی قریب نہیں'})
T['pl'] = {
 'hygiene': 'Darmowe prysznice często są w ośrodkach dziennego pobytu dla osób w kryzysie bezdomności i w niektórych noclegowniach, nawet jeśli mapa ich nie pokazuje. Na miejskich basenach i w ośrodkach sportowych zwykle można się umyć za niewielką opłatą. Ośrodek pomocy społecznej powie ci, dokąd iść.',
 'shelter': 'Miejsca szybko się kończą, więc zadzwoń, zanim pójdziesz. W większości krajów miejsce w schronisku przydziela ośrodek pomocy społecznej albo telefon interwencyjny, a zimą wiele miast przy dużym mrozie otwiera dodatkowe miejsca. Jeśli tej nocy grozi ci niebezpieczeństwo, zadzwoń pod numer alarmowy podany wyżej.',
 'food': 'Banki żywności często wymagają skierowania z ośrodka pomocy społecznej, ale jadłodajnie, ośrodki dziennego pobytu i parafie zwykle wydają ciepły posiłek bez dokumentów. Zapytaj w ośrodku pomocy społecznej albo w ośrodku dziennym, gdzie zjeść dzisiaj.',
 'health': 'W nagłym przypadku idź na szpitalny oddział ratunkowy (SOR): w większości krajów muszą ci pomóc, z dokumentami lub bez, z ubezpieczeniem lub bez. W innych sprawach zapytaj w najbliższej publicznej przychodni albo w aptece; w wielu miastach działają też bezpłatne gabinety organizacji charytatywnych.',
 'social': 'Jeśli w pobliżu nie ma ośrodka, w urzędzie miasta lub gminy powiedzą ci, który ośrodek pomocy społecznej odpowiada za twój adres. Ośrodki dzienne i organizacje charytatywne też pomagają w sprawach dokumentów i świadczeń.'}
T['ro'] = {
 'hygiene': 'Multe dușuri gratuite sunt în centrele de zi pentru persoane fără adăpost și în unele adăposturi, chiar dacă harta nu le arată. Bazinele și sălile de sport ale orașului au de obicei dușuri pentru o sumă mică. Serviciile sociale îți pot spune unde să mergi.',
 'shelter': 'Locurile se ocupă repede, așa că sună înainte să mergi. În majoritatea țărilor, locul într-un adăpost îl dau serviciile sociale sau o linie de urgență socială, iar iarna multe orașe deschid locuri în plus când e foarte frig. Dacă ești în pericol în noaptea asta, sună la numărul de urgență de mai sus.',
 'food': 'Băncile de alimente cer adesea o trimitere de la serviciile sociale, dar cantinele sociale, centrele de zi și bisericile dau de obicei o masă caldă fără acte. Întreabă la serviciile sociale sau la un centru de zi unde poți mânca azi.',
 'health': 'În caz de urgență, mergi la urgențele unui spital: în majoritatea țărilor trebuie să te trateze, cu sau fără acte ori asigurare. Pentru restul, întreabă la cel mai apropiat centru de sănătate public sau la o farmacie; în multe orașe sunt și cabinete gratuite ale organizațiilor caritabile.',
 'social': 'Dacă nu e niciun birou aproape, la primărie îți spun ce serviciu de asistență socială se ocupă de adresa ta. Centrele de zi și organizațiile caritabile te ajută și cu acte și ajutoare.'}
T['fa'] = {
 'hygiene': 'بسیاری از دوش‌های رایگان داخل مراکز روزانهٔ افراد بی‌خانمان و بعضی گرمخانه‌ها هستند، حتی اگر روی نقشه دیده نشوند. استخرها و مجموعه‌های ورزشی شهرداری معمولاً با هزینهٔ کم دوش دارند. مددکاری اجتماعی می‌تواند بگوید کجا بروی.',
 'shelter': 'جاها زود پر می‌شوند، پس قبل از رفتن تماس بگیر. در بیشتر کشورها جای خواب در گرمخانه یا سرپناه را خدمات اجتماعی یا خط فوریت‌های اجتماعی می‌دهد، و در زمستان بسیاری از شهرها در سرمای شدید جاهای بیشتری باز می‌کنند. اگر امشب در خطر هستی، با شمارهٔ اضطراری بالا تماس بگیر.',
 'food': 'بانک‌های غذا اغلب معرفی‌نامه از خدمات اجتماعی می‌خواهند، اما آشپزخانه‌های خیریه، مراکز روزانه و مساجد معمولاً بدون مدرک غذای گرم می‌دهند. از خدمات اجتماعی یا یک مرکز روزانه بپرس امروز کجا غذا بخوری.',
 'health': 'در شرایط اضطراری به بخش اورژانس بیمارستان برو: در بیشتر کشورها باید درمانت کنند، با مدرک یا بدون مدرک، با بیمه یا بدون بیمه. برای بقیهٔ موارد از نزدیک‌ترین مرکز بهداشت دولتی یا داروخانه بپرس؛ در بسیاری از شهرها درمانگاه‌های رایگان خیریه هم هست.',
 'social': 'اگر دفتری نزدیکت نیست، شهرداری می‌تواند بگوید کدام دفتر خدمات اجتماعی مسئول نشانی توست. مراکز روزانه و مؤسسات خیریه هم در کار مدارک و کمک‌هزینه‌ها کمک می‌کنند.'}
T['ur'] = {
 'hygiene': 'مفت نہانے کی جگہ اکثر بے گھر افراد کے لیے دن کے مراکز اور کچھ پناہ گاہوں میں ہوتی ہے، چاہے نقشے پر نظر نہ آئے۔ کچھ عوامی حمام کم پیسوں میں کھلے ہوتے ہیں۔ سماجی بہبود کا دفتر بتا سکتا ہے کہ کہاں جائیں۔',
 'shelter': 'جگہیں جلدی بھر جاتی ہیں، اس لیے جانے سے پہلے فون کریں۔ زیادہ تر ممالک میں پناہ گاہ میں جگہ سماجی بہبود کا محکمہ یا سماجی ہیلپ لائن دیتی ہے، اور سردیوں میں بہت سے شہر شدید سردی میں اضافی جگہیں کھولتے ہیں۔ اگر آج رات آپ خطرے میں ہیں تو اوپر دیا گیا ایمرجنسی نمبر ملائیں۔',
 'food': 'مفت کھانا اکثر لنگر، دسترخوان، مساجد، گوردواروں اور فلاحی اداروں میں ملتا ہے، کسی کاغذ کے بغیر۔ قریبی مسجد یا فلاحی ادارے سے پوچھیں کہ آج کہاں کھانا ملے گا۔',
 'health': 'ایمرجنسی میں ہسپتال کے ایمرجنسی وارڈ جائیں: زیادہ تر ممالک میں وہ آپ کا علاج کرنے کے پابند ہیں، کاغذات یا انشورنس ہو یا نہ ہو۔ باقی کاموں کے لیے قریبی سرکاری مرکزِ صحت یا فارمیسی سے پوچھیں؛ بہت سے شہروں میں فلاحی اداروں کے مفت کلینک بھی ہیں۔',
 'social': 'اگر قریب کوئی دفتر نہیں تو بلدیہ یا میونسپل کمیٹی بتا سکتی ہے کہ آپ کے پتے کے لیے کون سا سماجی بہبود کا دفتر ذمہ دار ہے۔ فلاحی ادارے بھی کاغذات اور امداد میں مدد کرتے ہیں۔'}
# R39: sitios donde estar (warm) y agua (water)
_W = {
'en': ('Public libraries, day centres, shopping centres and many places of worship let you sit inside for free during opening hours. In winter, many cities open warm spaces or extra places when it is very cold; social services or the town hall can tell you where.',
       'Cafés, restaurants and public buildings will often give you drinking water or refill a bottle if you ask. Libraries, stations, hospitals and parks often have a tap or fountain, even when the map does not show it.'),
'es': ('Las bibliotecas públicas, los centros de día, los centros comerciales y muchas parroquias y lugares de culto te dejan estar dentro gratis en su horario. En invierno, muchas ciudades abren espacios de calor o más plazas cuando hace mucho frío; en servicios sociales o en el ayuntamiento te dicen dónde.',
       'En bares, restaurantes y edificios públicos suelen darte agua potable o llenarte una botella si lo pides. Bibliotecas, estaciones, hospitales y parques suelen tener grifo o fuente, aunque el mapa no lo muestre.'),
'fr': ('Les bibliothèques, les accueils de jour, les centres commerciaux et beaucoup de lieux de culte te laissent t’asseoir au chaud gratuitement pendant leurs horaires. En hiver, beaucoup de villes ouvrent des espaces chauffés ou des places en plus quand il fait très froid ; les services sociaux ou la mairie peuvent te dire où.',
       'Les cafés, restaurants et bâtiments publics te donnent souvent de l’eau potable ou remplissent une bouteille si tu demandes. Bibliothèques, gares, hôpitaux et parcs ont souvent un robinet ou une fontaine, même si la carte ne les montre pas.'),
'pt': ('Bibliotecas públicas, centros de dia, centros comerciais e muitas igrejas e locais de culto deixam qualquer pessoa ficar lá dentro de graça no horário de abertura. No inverno, muitas cidades abrem espaços aquecidos ou mais vagas quando faz muito frio; a assistência social ou a câmara municipal sabem onde.',
       'Cafés, restaurantes e edifícios públicos costumam dar água potável ou encher uma garrafa se pedir. Bibliotecas, estações, hospitais e parques costumam ter torneira ou bebedouro, mesmo que o mapa não os mostre.'),
'ru': ('В библиотеках, дневных центрах, торговых центрах и многих храмах можно бесплатно посидеть в тепле в часы работы. Зимой в сильные морозы многие города открывают пункты обогрева; где они, подскажут в соцслужбе или администрации города.',
       'В кафе, ресторанах и государственных учреждениях часто дадут питьевой воды, если попросить. В библиотеках, на вокзалах, в больницах и парках часто есть кран или питьевой фонтанчик, даже если на карте его нет.'),
'uk': ('У бібліотеках, денних центрах, торговельних центрах і багатьох храмах можна безкоштовно посидіти в теплі в години роботи. Взимку в сильні морози багато міст відкривають пункти обігріву; де вони, підкажуть у соціальній службі чи міській раді.',
       'У кафе, ресторанах і державних установах часто дадуть питної води, якщо попросити. У бібліотеках, на вокзалах, у лікарнях і парках часто є кран або питний фонтанчик, навіть якщо на мапі його немає.'),
'ar': ('تسمح المكتبات العامة والمراكز النهارية ومراكز التسوّق وكثير من دور العبادة بالجلوس في الداخل مجانًا خلال ساعات العمل. وفي الشتاء تفتح مدن كثيرة أماكن دافئة إضافية عند البرد الشديد؛ يمكن للخدمات الاجتماعية أو البلدية أن تخبرك أين.',
       'كثيرًا ما تعطيك المقاهي والمطاعم والمباني العامة ماءً صالحًا للشرب إذا طلبت. وغالبًا ما يوجد صنبور أو نافورة شرب في المكتبات والمحطات والمستشفيات والحدائق والمساجد، حتى لو لم تظهر على الخريطة.'),
'pl': ('W bibliotekach, ośrodkach dziennego pobytu, centrach handlowych i wielu kościołach można za darmo posiedzieć w cieple w godzinach otwarcia. Zimą przy dużym mrozie wiele miast otwiera dodatkowe ogrzewalnie; ośrodek pomocy społecznej albo urząd miasta powie ci, gdzie.',
       'W kawiarniach, restauracjach i urzędach często dostaniesz wodę pitną, jeśli poprosisz. W bibliotekach, na dworcach, w szpitalach i parkach często jest kran lub poidełko, nawet jeśli mapa ich nie pokazuje.'),
'fa': ('کتابخانه‌های عمومی، مراکز روزانه، مراکز خرید و بسیاری از مساجد اجازه می‌دهند در ساعات کاری رایگان داخل بنشینی. در زمستان و سرمای شدید بسیاری از شهرها گرمخانه‌های بیشتری باز می‌کنند؛ خدمات اجتماعی یا شهرداری می‌تواند بگوید کجا.',
       'کافه‌ها، رستوران‌ها و ساختمان‌های دولتی اغلب اگر بخواهی آب آشامیدنی می‌دهند. در کتابخانه‌ها، ایستگاه‌ها، بیمارستان‌ها، پارک‌ها و مساجد اغلب شیر آب یا آبخوری هست، حتی اگر روی نقشه نباشد.'),
'ur': ('عوامی لائبریریاں، دن کے مراکز، شاپنگ مال اور بہت سی مساجد کھلنے کے اوقات میں اندر مفت بیٹھنے دیتی ہیں۔ سردیوں میں شدید سردی کے وقت بہت سے شہر اضافی گرم جگہیں کھولتے ہیں؛ سماجی بہبود کا دفتر یا بلدیہ بتا سکتی ہے کہ کہاں۔',
       'ہوٹل، ریستوران اور سرکاری عمارتیں اکثر مانگنے پر پینے کا پانی دے دیتی ہیں۔ مساجد، اسٹیشنوں، ہسپتالوں اور پارکوں میں اکثر نلکا یا پانی کی سبیل ہوتی ہے، چاہے نقشے پر نظر نہ آئے۔'),
}
for _l, (_w, _a) in _W.items():
    T[_l]['warm'] = _w; T[_l]['water'] = _a

# R43: ruso y ucraniano: la web tutea (звони, открой; телефонуй, відкрий); los consejos iban de usted
T['ru'].update({
 'shelter': 'Места быстро заканчиваются — позвони заранее. Почти везде место в приюте даёт соцслужба или социальная горячая линия, а зимой многие города в сильные морозы открывают дополнительные места. Если тебе сегодня ночью угрожает опасность, звони по номеру экстренной помощи выше.',
 'food': 'Продуктовые банки часто просят направление от соцслужбы, но благотворительные столовые, дневные центры и храмы обычно кормят горячей едой без документов. Спроси в соцслужбе или дневном центре, где поесть сегодня.',
 'health': 'В экстренном случае иди в приёмное отделение больницы: в большинстве стран там обязаны помочь, с документами или без, со страховкой или без. В остальных случаях спроси в ближайшей государственной поликлинике или аптеке; во многих городах есть бесплатные приёмы благотворительных организаций.',
 'social': 'Если рядом нет отделения, в администрации города подскажут, какая соцслужба отвечает за твой адрес. Дневные центры и благотворительные организации тоже помогают с документами и пособиями.'})
T['uk'].update({
 'shelter': 'Місця швидко закінчуються — зателефонуй заздалегідь. Майже скрізь місце в притулку дає соціальна служба або соціальна гаряча лінія, а взимку багато міст у сильні морози відкривають додаткові місця. Якщо тобі сьогодні вночі загрожує небезпека, телефонуй на номер екстреної допомоги вище.',
 'food': 'Продуктові банки часто просять направлення від соціальної служби, але благодійні їдальні, денні центри та храми зазвичай дають гарячу їжу без документів. Запитай у соціальній службі чи денному центрі, де поїсти сьогодні.',
 'health': 'У невідкладному випадку йди до приймального відділення лікарні: у більшості країн там зобов’язані допомогти, з документами чи без, зі страховкою чи без. В інших випадках запитай у найближчій державній поліклініці чи аптеці; у багатьох містах є безкоштовні прийоми благодійних організацій.',
 'social': 'Якщо поруч немає відділення, у міській раді підкажуть, яка соціальна служба відповідає за твою адресу. Денні центри й благодійні організації теж допомагають із документами та виплатами.'})
# R43: patch_live cambia «free clinics» por «clinics and hospitals» en las paginas de salud; se evita la expresion
T['en']['health'] = 'In an emergency, go to a hospital emergency department: in most countries they must treat you, with or without papers or insurance. For everything else, ask at the nearest public health centre or a pharmacy; in many cities charities also see people for free.'
# R45: persa: la web usa sobre todo el registro formal (کنید، بگیرید); los consejos pasan a «شما»
H['fa'] = 'اگر هیچ‌کدام نزدیک شما نیست'
T['fa'].update({
 'hygiene': 'بسیاری از دوش‌های رایگان داخل مراکز روزانهٔ افراد بی‌خانمان و بعضی گرمخانه‌ها هستند، حتی اگر روی نقشه دیده نشوند. استخرها و مجموعه‌های ورزشی شهرداری معمولاً با هزینهٔ کم دوش دارند. مددکاری اجتماعی می‌تواند بگوید کجا بروید.',
 'shelter': 'جاها زود پر می‌شوند، پس قبل از رفتن تماس بگیرید. در بیشتر کشورها جای خواب در گرمخانه یا سرپناه را خدمات اجتماعی یا خط فوریت‌های اجتماعی می‌دهد، و در زمستان بسیاری از شهرها در سرمای شدید جاهای بیشتری باز می‌کنند. اگر امشب در خطر هستید، با شمارهٔ اضطراری بالا تماس بگیرید.',
 'food': 'بانک‌های غذا اغلب معرفی‌نامه از خدمات اجتماعی می‌خواهند، اما آشپزخانه‌های خیریه، مراکز روزانه و مساجد معمولاً بدون مدرک غذای گرم می‌دهند. از خدمات اجتماعی یا یک مرکز روزانه بپرسید امروز کجا غذا بخورید.',
 'health': 'در شرایط اضطراری به بخش اورژانس بیمارستان بروید: در بیشتر کشورها باید شما را درمان کنند، با مدرک یا بدون مدرک، با بیمه یا بدون بیمه. برای بقیهٔ موارد از نزدیک‌ترین مرکز بهداشت دولتی یا داروخانه بپرسید؛ در بسیاری از شهرها درمانگاه‌های رایگان خیریه هم هست.',
 'social': 'اگر دفتری نزدیک شما نیست، شهرداری می‌تواند بگوید کدام دفتر خدمات اجتماعی مسئول نشانی شماست. مراکز روزانه و مؤسسات خیریه هم در کار مدارک و کمک‌هزینه‌ها کمک می‌کنند.',
 'warm': 'کتابخانه‌های عمومی، مراکز روزانه، مراکز خرید و بسیاری از مساجد اجازه می‌دهند در ساعات کاری رایگان داخل بنشینید. در زمستان و سرمای شدید بسیاری از شهرها گرمخانه‌های بیشتری باز می‌کنند؛ خدمات اجتماعی یا شهرداری می‌تواند بگوید کجا.',
 'water': 'کافه‌ها، رستوران‌ها و ساختمان‌های دولتی اغلب اگر بخواهید آب آشامیدنی می‌دهند. در کتابخانه‌ها، ایستگاه‌ها، بیمارستان‌ها، پارک‌ها و مساجد اغلب شیر آب یا آبخوری هست، حتی اگر روی نقشه نباشد.'})
