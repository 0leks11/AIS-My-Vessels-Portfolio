# My Track — research evidence update, 27 December 2026

This is a research and provenance update, not an update to the live map. Vessel identities refer to the already public maritime portfolio. Observed AIS, source metadata, derived observations, and hypotheses remain separate. No private records, credentials, source archives, or unrelated vessel records are republished.

## GSL VIOLETTA — IMO 9214202

The open [ADAPTATION AISStream dataset (Zenodo 25010773)](https://doi.org/10.5281/zenodo.25010773), CC BY 4.0, was screened for May–June 2024 using normalized receiver position records and static messages. Four files total 278,662,667 records; 281 position messages matched the target identity (149 May, 132 June), and 29 static messages corroborated identity (not position). Of the 281, 272 were already represented in the prior research snapshot; nine May 31 position observations remain candidates awaiting full track QA. These are not 281 additional confirmed positions. No raw AIS files or candidate coordinates are redistributed here.

## Four-vessel Sentinel-2 AIS-associated dataset screen

The open [Ahmet Çağrı Üstün dataset (Zenodo 18681867)](https://doi.org/10.5281/zenodo.18681867), CC BY 4.0, published 18 February 2026, contains a selected AIS-position matching table for Sentinel-2 imagery. The full table (455,397 observations; source dates 6 Jan 2022–28 Dec 2024) was decoded and screened by exact IMO/MMSI. No matches were found for:
- MAERSK VIGO — IMO 9401697
- SAFEEN PRIZE — IMO 9603594
- SAFMARINE BENGUELA — IMO 9355367
- GSL VIOLETTA — IMO 9214202

Verified publisher MD5 384c4b277d78ccd36c31746f02c1c3ad; SHA256 fd22c9d91a015cdefaba353ebcabc4e76be81ee94d58dea33be1161ce8bc3ea0 for the input matching table. The data is a selected sample, not comprehensive AIS coverage. No match does not prove vessel absence.

## SAFMARINE BENGUELA — Poti hypothesis

[APM Terminals Poti's public statement](https://www.linkedin.com/posts/apmterminalspoti_this-morning-poti-port-welcomed-the-longest-activity-7158032024400769026-W0lR), [reported on 30 Jan 2024](https://bp.ge/news/infrastruqtura/apm-terminals-fotis-portshi-shemovida-yvelaze-didi-sakonteinero-gemi-mat-shoris-rats-aqamde-migvighia) and [identified by STV](https://stv.ge/news/7803), states that MSC EDITH II (216 m) was the longest container vessel received by the operator to date. The [Port of Hamburg vessel profile](https://www.hafen-hamburg.de/en/vessels/safmarine-benguela-48639/) lists IMO 9355367 at 223.3 m. If the operator's historical claim is accurate, an earlier container-terminal call by BENGUELA in 2023 would be unlikely. This does not exclude an offshore passage, roadstead call, different operator, or incomplete public statement. No confirmed Poti call or AIS point is asserted.

## Taiwan historical AIS research source

The Taiwan Institute of Transportation documents [historical data access and receiver custody](https://www.motc.gov.tw/201506260001/app/data/doc?detailNo=5&id=2583&module=metting&serno=201706270001&type=s#page=2) and [continued collection from the Maritime and Port Bureau](https://www.iot.gov.tw/uploads/asset/data/661955fe367376304acd4c41/B1120130.pdf#page=39). The [2022 source study](https://doi.org/10.3390/electronics13010098) confirms receipt of coastal AIS for academic research. This documents source existence, not free access to historic raw data for individuals and not the presence of HECTOR or VIOLETTA. No new target observation is asserted.

The confirmed map geometry remains untouched.

### Additional archive-access checks

- METU's [2019 thesis](https://open.metu.edu.tr/handle/11511/44461) describes a DEBS dataset covering March–May 2015, before the relevant ANTARES interval. The [2019 maritime transport study](https://doi.org/10.3390/s19194197) uses commercial 2013–2016 data, reduced to port sequences; no public raw ship-specific records were identified.
- An April 2017 [report from Rizhao](https://rizhao.dzwww.com/rzxw/201704/t20170419_15798185.html) documents the newly operational electronic vessel quarantine system. The [Shandong government portal manual](https://www.jining.gov.cn/attach/0/a89c9e21901448f584939cfc0d9b5a8e.pdf#page=107) describes release queries by ship/IMO and port, requiring authorization. No named HECTOR record was found.
- Georgian [government decision 454 (2019)](https://www.matsne.gov.ge/ka/document/view/4657394) specifies ship-level maritime health declaration forms, including arrival port/date and past ports with departure dates. Only the public blank forms and regulatory provisions were examined, not private records. This is a potential historical archive route, not confirmation that BENGUELA called at Poti.

These checks add information about coverage, custodians and limits, not new verified coordinates. Existing track and production map remain unchanged.

- For Tema, a [2021 GPHA operational report](https://ghanaports.gov.gh/media/news-details/349/61V5A6BA9X8/STATE-AGENCIES-AT-GHANA%E2%80%99S-PORTS-WORKING-TOGETHER-TOWARDS-EFFICIENT-WASTE-RECEPTION-SERVICES-) documents the waste-reception provider's boarding and permission workflow. The [IMO standard receipt](https://wwwcdn.imo.org/localresources/en/OurWork/Environment/Documents/MEPC.1-Circ.834-Rev.1.pdf) includes IMO, location and actual service date/time. No GSL VIOLETTA receipt was found; facility use and archival retention are unverified.
- The [2016 Yeosu regional towage notice](https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000065791) and [Port-MIS towage documentation](https://www.icpa.or.kr/content/view.do?contentKey=11&menuKey=748) describe records of completed tug work in addition to assignments. No original HECTOR towage record for the relevant period was available.
- The World Bank's [Red Sea monitoring extraction](https://datapartnership.org/red-sea-monitoring/notebooks/routes/1-data-extraction.html) groups AIS observations by vessel and port polygon. Its [processing notebook](https://datapartnership.org/red-sea-monitoring/notebooks/routes/3-process-routes.html) lists monthly inputs from January 2023 to September 2024, encompassing the research periods for SAFEEN PRIZE, SAFMARINE BENGUELA and GSL VIOLETTA. The [data access policy](https://datapartnership.org/red-sea-monitoring/docs/3-add-resources.html) distinguishes restricted project-team inputs from public outputs. No named target observations were found in publicly released material; modeled network routes are not individual tracks.
- [Cyprus CUT-AIS / ais2eta](https://github.com/cut-dicl/ais2eta) is a public research training subset of Eastern Mediterranean AIS. The exact 10,491,028-byte ZIP, SHA256 `5c7085f67f7a17b228616d89d807c6734368d462822dc08d737e69e20a3579c4`, was streamed and screened: 1,006,349 rows, 1 July–27 August 2020, zero matching MMSI 636017781 (APOLLON). Other target working windows do not intersect these dates. The [study](https://doi.org/10.3390/jmse12081362) describes the larger 2020–22 archive, not a complete public raw release. A selected training sample cannot establish absence.
- For IOLAOS, the [2021 North Sea Port tariff, Art. 10–13](https://www.binnenvaartkennis.nl/wp-content/uploads/2021/02/Haventarieven-2021-North-Sea-Port-Netherlands-definitief-versie-6.pdf#page=28) distinguishes final post-departure dues declarations from advance notices. No named executed declaration or precise berth/time was available.
- [Fuentes and Munim (2025)](https://doi.org/10.1016/j.tre.2025.104319) describe an AIS-derived per-vessel Panama Canal transit analysis using UN Global Platform records from January 2019 to May 2024, including polygon-based lock crossing and anchorage times. Both SAFMARINE BENGUELA and GSL VIOLETTA research windows intersect these dates, but the source excludes interrupted transits and releases aggregate results; no public matching vessel record is established.
- The [2017 Korean VTS administrative rule](https://www.law.go.kr/admRulLsInfoP.do?admRulSeq=2100000093075) requires actual vessel-movement records and sets a three-year ordinary retention period. This has elapsed for HECTOR's 2017–18 window; no named record or evidence of actual destruction was retrieved.
- [Ravenna Port Authority's study](https://www.port.ravenna.it/media/files/Vol1-Quadro-conoscitivo.pdf#page=22) establishes historical use of Avvisatore Marittimo arrival registers in 2003–04. A [2026 Coast Guard announcement](https://it.linkedin.com/posts/guardiacostiera_guardiacostiera-digitalizzazione-shipping-activity-7450838970092990465-rdis) describes a national actual/estimated arrival and departure board; historical 2015 retention or migration is unverified. No named ANTARES record found.
