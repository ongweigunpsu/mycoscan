/**
 * Country code tables, generated from the ISO 3166 data in pycountry.
 *
 * Stored as compact strings rather than object literals: the whole file
 * stays small and parses once at module load.
 *
 *   NUMERIC_TO_ALPHA2_RAW  ISO numeric (the ids used by world-atlas
 *                          TopoJSON) to ISO alpha-2
 *   ALPHA2_TO_NAME_RAW     alpha-2 to display name
 */

const NUMERIC_TO_ALPHA2_RAW = "4AF 8AL 10AQ 12DZ 16AS 20AD 24AO 28AG 31AZ 32AR 36AU 40AT 44BS 48BH 50BD 51AM 52BB 56BE 60BM 64BT 68BO 70BA 72BW 74BV 76BR 84BZ 86IO 90SB 92VG 96BN 100BG 104MM 108BI 112BY 116KH 120CM 124CA 132CV 136KY 140CF 144LK 148TD 152CL 156CN 158TW 162CX 166CC 170CO 174KM 175YT 178CG 180CD 184CK 188CR 191HR 192CU 196CY 203CZ 204BJ 208DK 212DM 214DO 218EC 222SV 226GQ 231ET 232ER 233EE 234FO 238FK 239GS 242FJ 246FI 248AX 250FR 254GF 258PF 260TF 262DJ 266GA 268GE 270GM 275PS 276DE 288GH 292GI 296KI 300GR 304GL 308GD 312GP 316GU 320GT 324GN 328GY 332HT 334HM 336VA 340HN 344HK 348HU 352IS 356IN 360ID 364IR 368IQ 372IE 376IL 380IT 384CI 388JM 392JP 398KZ 400JO 404KE 408KP 410KR 414KW 417KG 418LA 422LB 426LS 428LV 430LR 434LY 438LI 440LT 442LU 446MO 450MG 454MW 458MY 462MV 466ML 470MT 474MQ 478MR 480MU 484MX 492MC 496MN 498MD 499ME 500MS 504MA 508MZ 512OM 516NA 520NR 524NP 528NL 531CW 533AW 534SX 535BQ 540NC 548VU 554NZ 558NI 562NE 566NG 570NU 574NF 578NO 580MP 581UM 583FM 584MH 585PW 586PK 591PA 598PG 600PY 604PE 608PH 612PN 616PL 620PT 624GW 626TL 630PR 634QA 638RE 642RO 643RU 646RW 652BL 654SH 659KN 660AI 662LC 663MF 666PM 670VC 674SM 678ST 682SA 686SN 688RS 690SC 694SL 702SG 703SK 704VN 705SI 706SO 710ZA 716ZW 724ES 728SS 729SD 732EH 740SR 744SJ 748SZ 752SE 756CH 760SY 762TJ 764TH 768TG 772TK 776TO 780TT 784AE 788TN 792TR 795TM 796TC 798TV 800UG 804UA 807MK 818EG 826GB 831GG 832JE 833IM 834TZ 840US 850VI 854BF 858UY 860UZ 862VE 876WF 882WS 887YE 894ZM";
const ALPHA2_TO_NAME_RAW = "ADAndorra|AEUnited Arab Emirates|AFAfghanistan|AGAntigua and Barbuda|AIAnguilla|ALAlbania|AMArmenia|AOAngola|AQAntarctica|ARArgentina|ASAmerican Samoa|ATAustria|AUAustralia|AWAruba|AX\u00c5land Islands|AZAzerbaijan|BABosnia and Herzegovina|BBBarbados|BDBangladesh|BEBelgium|BFBurkina Faso|BGBulgaria|BHBahrain|BIBurundi|BJBenin|BLSaint Barth\u00e9lemy|BMBermuda|BNBrunei Darussalam|BOBolivia|BQBonaire|BRBrazil|BSBahamas|BTBhutan|BVBouvet Island|BWBotswana|BYBelarus|BZBelize|CACanada|CCCocos (Keeling) Islands|CDCongo|CFCentral African Republic|CGCongo|CHSwitzerland|CIC\u00f4te d'Ivoire|CKCook Islands|CLChile|CMCameroon|CNChina|COColombia|CRCosta Rica|CUCuba|CVCabo Verde|CWCura\u00e7ao|CXChristmas Island|CYCyprus|CZCzechia|DEGermany|DJDjibouti|DKDenmark|DMDominica|DODominican Republic|DZAlgeria|ECEcuador|EEEstonia|EGEgypt|EHWestern Sahara|EREritrea|ESSpain|ETEthiopia|FIFinland|FJFiji|FKFalkland Islands (Malvinas)|FMMicronesia|FOFaroe Islands|FRFrance|GAGabon|GBUnited Kingdom|GDGrenada|GEGeorgia|GFFrench Guiana|GGGuernsey|GHGhana|GIGibraltar|GLGreenland|GMGambia|GNGuinea|GPGuadeloupe|GQEquatorial Guinea|GRGreece|GSSouth Georgia and the South Sandwich Islands|GTGuatemala|GUGuam|GWGuinea-Bissau|GYGuyana|HKHong Kong|HMHeard Island and McDonald Islands|HNHonduras|HRCroatia|HTHaiti|HUHungary|IDIndonesia|IEIreland|ILIsrael|IMIsle of Man|INIndia|IOBritish Indian Ocean Territory|IQIraq|IRIran|ISIceland|ITItaly|JEJersey|JMJamaica|JOJordan|JPJapan|KEKenya|KGKyrgyzstan|KHCambodia|KIKiribati|KMComoros|KNSaint Kitts and Nevis|KPNorth Korea|KRSouth Korea|KWKuwait|KYCayman Islands|KZKazakhstan|LALaos|LBLebanon|LCSaint Lucia|LILiechtenstein|LKSri Lanka|LRLiberia|LSLesotho|LTLithuania|LULuxembourg|LVLatvia|LYLibya|MAMorocco|MCMonaco|MDMoldova|MEMontenegro|MFSaint Martin (French part)|MGMadagascar|MHMarshall Islands|MKNorth Macedonia|MLMali|MMMyanmar|MNMongolia|MOMacao|MPNorthern Mariana Islands|MQMartinique|MRMauritania|MSMontserrat|MTMalta|MUMauritius|MVMaldives|MWMalawi|MXMexico|MYMalaysia|MZMozambique|NANamibia|NCNew Caledonia|NENiger|NFNorfolk Island|NGNigeria|NINicaragua|NLNetherlands|NONorway|NPNepal|NRNauru|NUNiue|NZNew Zealand|OMOman|PAPanama|PEPeru|PFFrench Polynesia|PGPapua New Guinea|PHPhilippines|PKPakistan|PLPoland|PMSaint Pierre and Miquelon|PNPitcairn|PRPuerto Rico|PSPalestine|PTPortugal|PWPalau|PYParaguay|QAQatar|RER\u00e9union|RORomania|RSSerbia|RURussian Federation|RWRwanda|SASaudi Arabia|SBSolomon Islands|SCSeychelles|SDSudan|SESweden|SGSingapore|SHSaint Helena|SISlovenia|SJSvalbard and Jan Mayen|SKSlovakia|SLSierra Leone|SMSan Marino|SNSenegal|SOSomalia|SRSuriname|SSSouth Sudan|STSao Tome and Principe|SVEl Salvador|SXSint Maarten (Dutch part)|SYSyria|SZEswatini|TCTurks and Caicos Islands|TDChad|TFFrench Southern Territories|TGTogo|THThailand|TJTajikistan|TKTokelau|TLTimor-Leste|TMTurkmenistan|TNTunisia|TOTonga|TRT\u00fcrkiye|TTTrinidad and Tobago|TVTuvalu|TWTaiwan|TZTanzania|UAUkraine|UGUganda|UMUnited States Minor Outlying Islands|USUnited States|UYUruguay|UZUzbekistan|VAHoly See (Vatican City State)|VCSaint Vincent and the Grenadines|VEVenezuela|VGVirgin Islands|VIVirgin Islands|VNVietnam|VUVanuatu|WFWallis and Futuna|WSSamoa|YEYemen|YTMayotte|ZASouth Africa|ZMZambia|ZWZimbabwe";

export const numericToAlpha2 = Object.fromEntries(
  NUMERIC_TO_ALPHA2_RAW.split(' ').map((t) => [t.slice(0, -2), t.slice(-2)])
);

export const alpha2ToName = Object.fromEntries(
  ALPHA2_TO_NAME_RAW.split('|').map((t) => [t.slice(0, 2), t.slice(2)])
);

export function countryName(code) {
  if (!code || code === 'ZZ') return 'Unknown';
  return alpha2ToName[code] || code;
}

/** Rough continent grouping for the summary row on the stats page. */
const REGIONS = {
  'North America': 'US CA MX GT CR PA CU DO JM HT HN NI SV BZ BS TT BB PR',
  'South America': 'BR AR CL CO PE VE EC BO PY UY GY SR',
  Europe:
    'GB DE FR IT ES NL BE AT CH SE NO DK FI IE PT PL CZ HU RO GR BG HR RS SK SI LT LV EE IS LU MT CY AL MK BA ME MD UA BY RU',
  Asia:
    'CN JP KR IN TW HK SG MY TH VN PH ID PK BD LK NP MM KH LA MN KZ UZ KG TJ TM AF IR IQ SA AE IL JO LB SY YE OM QA KW BH GE AM AZ BT MV BN MO TR',
  Africa:
    'ZA NG EG KE GH ET TZ UG MA DZ TN LY SD SN CI CM ZW ZM MW MZ AO NA BW RW BI ML BF NE TD SO MG MU CV GA CG CD GN BJ TG SL LR GM LS SZ DJ ER SS',
  Oceania: 'AU NZ PG FJ NC SB VU WS TO PF GU',
};

const CODE_TO_REGION = {};
for (const [region, codes] of Object.entries(REGIONS)) {
  for (const c of codes.split(' ')) CODE_TO_REGION[c] = region;
}

export function continentOf(code) {
  return CODE_TO_REGION[code] || 'Other';
}
