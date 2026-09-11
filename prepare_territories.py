from pathlib import Path
import json,re
root=Path.cwd()
labels=['População','Cinemas','Teatros','Casas noturnas','Hotéis','Restaurantes','Universidades']
keys=['population','cinemas','theatres','nightlife','hotels','restaurants','universities']
definitions=[
'População residente no recorte geográfico indicado.',
'Estabelecimentos cinematográficos; não salas ou telas individuais.',
'Espaços permanentes destinados regularmente a apresentações teatrais ou artes performativas.',
'Discotecas e clubes de dança. Excluir bares, pubs e espaços exclusivamente de música ao vivo; validar a classificação da fonte.',
'Somente estabelecimentos classificados como hotéis; excluir outras modalidades de alojamento turístico.',
'Estabelecimentos classificados como restaurantes; registrar a classificação estatística da fonte e excluir outras categorias de restauração.',
'Instituições reconhecidas como universidades, com sede no recorte indicado; contar cada instituição uma vez. Excluir faculdades, institutos e centros universitários.'
]
rows=[('belo-horizonte','BH','001','Belo Horizonte','Município','municipality','19°55′S · 43°56′W','#FC9000'),('goiania','GO','002','Goiânia','Município','municipality','16°41′S · 49°16′W','#61DF00'),('anapolis','AN','003','Anápolis','Município','municipality','16°20′S · 48°57′W','#E30041'),('lisboa','LX','004','Lisboa','Município','municipality','38°43′N · 09°08′W','#065EA2'),('berlim','BE','005','Berlim','Cidade-estado','city_state','52°31′N · 13°24′E','#BAC5CE'),('acores','AZ','006','Açores','Região Autónoma','autonomous_region','37°47′N · 25°30′W','#033A64')]
data=[]
for id,short,code,city,geo,geok,coord,accent in rows:
 data.append(dict(id=id,short=short,code=code,city=city,geography=geok,geographyLabel=geo,coordinates={'display':coord,'scope':'map_point','note':'São Miguel' if id=='acores' else None},accent=accent,href='#'+id,indicators={k:dict(value=None,year=None,source=None,geography=geok,definition=d,missingReason='not_researched',sourceDefinition=None,comparability='pending_validation') for k,d in zip(keys,definitions)}))
(root/'territories-data.js').write_text('// Critérios de coleta; nenhum valor foi pesquisado. source: { title, url } quando validada.\n// Coordenadas existentes são pontos cartográficos, não delimitam o recorte estatístico.\nwindow.TERRITORY_INDICATORS = '+json.dumps(dict(zip(keys,labels)),ensure_ascii=False,indent=2)+';\nwindow.TERRITORIES = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
p=root/'territorios.html';s=p.read_text(encoding='utf-8')
copy={
'Cartografia de interesse e articulação do Onça Lince: uma rede internacional em desenvolvimento.':'Fichas territoriais do Onça Lince: população, cultura, serviços e educação, com recortes geográficos explícitos.',
'Horizonte territorial do Onça Lince':'Contexto territorial em indicadores',
'Esta cartografia reúne interesses e articulações em diferentes estágios de desenvolvimento. Os pontos no mapa não equivalem a unidades institucionais.':'As fichas apresentam os recortes geográficos e os critérios dos indicadores. Municípios, cidade-estado e Região Autónoma são unidades distintas; os dados devem ser lidos no respectivo contexto.',
'horizonte territorial em expansão':'— indica dado ainda não disponível ou não comparável',
'Uma rede territorial em construção entre Belo Horizonte, Goiânia, Anápolis e Lisboa.':'Cartografia internacional · Brasil · Portugal · Alemanha.'}
for old,new in copy.items():assert old in s;s=s.replace(old,new)
def section(m):
 block=m[0];id=re.search(r'data-territory="([^"]+)"',block)[1];t=next(t for t in data if t['id']==id)
 block=re.sub(r'<p class="dossier-summary">.*?</p>','<p class="dossier-summary">'+t['geographyLabel']+'</p>',block)
 block=block.replace('Território de interesse · Portugal','Portugal').replace('Ponto de articulação · Alemanha','Alemanha')
 if id=='acores':block=block.replace('</header>','  <p class="territory-coordinate-note">Ponto cartográfico em São Miguel; indicadores referentes à Região Autónoma dos Açores.</p>\n        </header>')
 start=block.index('        <div class="dossier-fields">')
 block=block[:start]+'        <div class="territory-statistics" data-statistics="'+id+'">\n          <p>Indicadores aguardam pesquisa e validação de fontes.</p>\n        </div>\n      </div>\n    </section>'
 return block
s=re.sub(r'<section\b[^>]*data-territory="[^"]+"[\s\S]*?</section>',section,s)
s=s.replace('<link rel="stylesheet" href="nucleos.css">','<link rel="stylesheet" href="nucleos.css">\n  <link rel="stylesheet" href="territories.css">')
s=s.replace('<script src="nucleos.js"></script>','<script src="territories-data.js"></script>\n  <script src="territories.js"></script>')
p.write_text(s,encoding='utf-8')
# Reuse navigation behavior, removing legacy person/role metadata from this page.
s=(root/'nucleos.js').read_text(encoding='utf-8');s=s[s.index('const territorySections'):];s=s[:s.index('// O conteúdo institucional')]
s=s.replace('registerNucleusData','registerTerritoryData').replace('NUCLEI','window.TERRITORIES').replace('nucleus','territory').replace('Nucleus','Territory')
s=s.replace('      element.dataset.territoryRole = territory.role;\n','').replace("      element.dataset.territoryPeople = territory.people.join(', ');\n",'')
(root/'territories.js').write_text(s,encoding='utf-8')
translations={
'População':('Population','Bevölkerung'),'Cinemas':('Cinemas','Kinos'),'Teatros':('Theatres','Theater'),'Casas noturnas':('Nightclubs','Nachtclubs'),'Hotéis':('Hotels','Hotels'),'Restaurantes':('Restaurants','Restaurants'),'Universidades':('Universities','Universitäten'),
'Fonte':('Source','Quelle'),'Ano':('Year','Jahr'),'Recorte geográfico':('Geographical scope','Geografischer Bezugsraum'),'Definição':('Definition','Definition'),'Município':('Municipality','Gemeinde'),'Cidade-estado':('City-state','Stadtstaat'),'Região Autónoma':('Autonomous Region','Autonome Region'),
'Fontes e critérios':('Sources and criteria','Quellen und Kriterien'),'Indicadores aguardam pesquisa e validação de fontes.':('Indicators await research and source validation.','Die Kennzahlen stehen bis zur Recherche und Quellenprüfung noch aus.'),
'Ponto cartográfico em São Miguel; indicadores referentes à Região Autónoma dos Açores.':('Map point on São Miguel; indicators cover the Autonomous Region of the Azores.','Kartenpunkt auf São Miguel; die Kennzahlen beziehen sich auf die Autonome Region der Azoren.'),
'Contexto territorial em indicadores':('Territorial context through indicators','Geografischer Kontext anhand von Kennzahlen'),
'Fichas territoriais do Onça Lince: população, cultura, serviços e educação, com recortes geográficos explícitos.':('Onça Lince territorial profiles: population, culture, services and education, with explicit geographical scopes.','Gebietsprofile von Onça Lince: Bevölkerung, Kultur, Dienstleistungen und Bildung mit ausdrücklich angegebenen geografischen Bezugsräumen.'),
'As fichas apresentam os recortes geográficos e os critérios dos indicadores. Municípios, cidade-estado e Região Autónoma são unidades distintas; os dados devem ser lidos no respectivo contexto.':('The profiles present geographical scopes and indicator criteria. Municipalities, a city-state and an Autonomous Region are distinct units; data should be read in their respective context.','Die Profile zeigen geografische Bezugsräume und Kriterien der Kennzahlen. Gemeinden, ein Stadtstaat und eine Autonome Region sind unterschiedliche Einheiten; die Daten sind im jeweiligen Kontext zu lesen.'),
'— indica dado ainda não disponível ou não comparável':('— indicates data not yet available or not comparable','— steht für noch nicht verfügbare oder nicht vergleichbare Daten'),
'Cartografia internacional · Brasil · Portugal · Alemanha.':('International cartography · Brazil · Portugal · Germany.','Internationale Kartografie · Brasilien · Portugal · Deutschland.')}
en=['Resident population within the stated geographical scope.','Cinema establishments; not individual screens or auditoriums.','Permanent venues regularly used for theatrical or performing arts presentations.','Discotheques and dance clubs. Exclude bars, pubs and venues exclusively for live music; validate the source classification.','Only establishments classified as hotels; exclude other types of tourist accommodation.','Establishments classified as restaurants; record the source’s statistical classification and exclude other food-service categories.','Institutions recognised as universities, headquartered within the stated area; count each institution once. Exclude colleges, institutes and university centres.']
de=['Wohnbevölkerung im angegebenen geografischen Bezugsraum.','Kinobetriebe; keine einzelnen Säle oder Leinwände.','Dauerhafte Veranstaltungsorte, die regelmäßig für Theater oder darstellende Künste genutzt werden.','Diskotheken und Tanzclubs. Bars, Pubs und reine Livemusikstätten ausschließen; die Klassifikation der Quelle prüfen.','Nur als Hotels klassifizierte Betriebe; andere touristische Beherbergungsarten ausschließen.','Als Restaurants klassifizierte Betriebe; statistische Klassifikation der Quelle dokumentieren und andere Gastronomiekategorien ausschließen.','Als Universitäten anerkannte Institutionen mit Hauptsitz im angegebenen Gebiet; jede Institution einmal zählen. Colleges, Institute und Hochschulzentren ausschließen.']
translations.update({d:(e,g) for d,e,g in zip(definitions,en,de)})
for i,lang in enumerate(['en','de']):
 p=root/f'locales/{lang}.js';s=p.read_text(encoding='utf-8');pos=s.rfind('}');existing=json.loads(s[s.index('{'):pos+1]);added={k:v[i] for k,v in translations.items() if k not in existing}
 s=s[:pos].rstrip().rstrip(',')+',\n'+',\n'.join('  '+json.dumps(k,ensure_ascii=False)+': '+json.dumps(v,ensure_ascii=False) for k,v in added.items())+'\n};\n';p.write_text(s,encoding='utf-8')
