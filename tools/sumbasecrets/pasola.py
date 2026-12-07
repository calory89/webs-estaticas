# Pasola dates shown in the home band, the dates box on the Pasola guides and the Event structured data.
# RULE: only add a date that an official body has announced (Dinas Pariwisata of West or Southwest Sumba, the regency
# government, the provincial tourism office or the Ministry of Tourism), with the URL where it was announced.
# Never copy dates from a tour operator or a blog without an official source. Leave EVENTS empty until then.
#
# Each event: {"d": "2027-02-18", "n": "Pasola Lamboya", "w": "Hobba Kalla field, Lamboya, West Sumba", "ll": [lat, lng] or None}
YEAR = 2027
EVENTS = []
SOURCE = {"n": "", "u": ""}   # name of the body that announced the dates and the page where it did
CHECKED = "2026-12-07"        # last day someone looked for the announcement

PASOLA = {"y": YEAR, "ev": sorted(EVENTS, key=lambda e: e["d"]), "src": SOURCE, "chk": CHECKED}
