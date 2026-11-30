# -*- coding: utf-8 -*-
# R42: titulos de las paginas de pais que usaban la plantilla de ciudad («à Belgique», «в городе Россия», «w mieście Polska», «em Brasil»)
_FR = {'Belgique': 'en Belgique', 'Bénin': 'au Bénin', 'Burkina Faso': 'au Burkina Faso', 'Burundi': 'au Burundi', 'Cameroun': 'au Cameroun',
       'République centrafricaine': 'en République centrafricaine', 'Tchad': 'au Tchad', 'Comores': 'aux Comores', 'Congo-Kinshasa': 'au Congo-Kinshasa',
       'Djibouti': 'à Djibouti', 'France': 'en France', 'Guinée': 'en Guinée', 'Haïti': 'en Haïti', 'Côte d’Ivoire': 'en Côte d’Ivoire',
       'Madagascar': 'à Madagascar', 'Mali': 'au Mali', 'Mauritanie': 'en Mauritanie', 'Niger': 'au Niger', 'Congo-Brazzaville': 'au Congo-Brazzaville',
       'Rwanda': 'au Rwanda', 'Sénégal': 'au Sénégal', 'Togo': 'au Togo', 'Suisse': 'en Suisse', 'Luxembourg': 'au Luxembourg', 'Canada': 'au Canada',
       'Maroc': 'au Maroc', 'Algérie': 'en Algérie', 'Tunisie': 'en Tunisie', 'Gabon': 'au Gabon'}
FIX = {'Aide gratuite à %s' % k: 'Aide gratuite %s' % v for k, v in _FR.items() if not v.startswith('à ')}
FIX.update({'Бесплатная помощь в городе Беларусь': 'Бесплатная помощь в Беларуси', 'Бесплатная помощь в городе Казахстан': 'Бесплатная помощь в Казахстане',
            'Бесплатная помощь в городе Киргизия': 'Бесплатная помощь в Киргизии', 'Бесплатная помощь в городе Россия': 'Бесплатная помощь в России',
            'Безкоштовна допомога у місті Україна': 'Безкоштовна допомога в Україні', 'Darmowa pomoc w mieście Polska': 'Darmowa pomoc w Polsce',
            'Ajuda gratuita em Brasil': 'Ajuda gratuita no Brasil', 'Ajuda gratuita em Guiné-Bissau': 'Ajuda gratuita na Guiné-Bissau'})
