// Sample home delivery rates in rupees. Orders at or above freeFrom have no fee.
const deliveryPolicy = { fee: 20, freeFrom: 300 };

// A fixed, fictional stock snapshot. Prices are INR per displayed pack and quantities are in packs.
const categories = [
  ["tabs", "Tablets", "टैबलेट"],
  ["caps", "Capsules", "कैप्सूल"],
  ["syrups", "Syrups", "सिरप"],
  ["drops", "Drops", "ड्रॉप्स"],
  ["creams", "Creams", "क्रीम"],
  ["firstaid", "First aid", "प्राथमिक उपचार"]
];
const manufacturers = ["Example Remedies", "Sample Health Labs", "Demo Care Products", "Example Medical Supplies"];
const inventory = [
  // form, generic name, Hindi name, strength, fictional brand, manufacturer, pack, Hindi pack, quantity, PTR, PTC, search aliases
  [0,"Paracetamol","पैरासिटामोल","500 mg","ParaEase",0,"10 tablets","10 टैबलेट",48,9,14,"acetaminophen pcm पेरासिटामोल पैरासीटामोल"],
  [0,"Cetirizine","सिट्रीज़ीन","10 mg","Cetriva",1,"10 tablets","10 टैबलेट",32,12,19,"cetirizine hydrochloride सेटिरिज़िन सिट्रीजीन"],
  [1,"Vitamin D3","विटामिन डी3","1,000 IU","D-Sun",1,"10 capsules","10 कैप्सूल",18,52,75,"cholecalciferol softgel विटामिन डी"],
  [2,"Lactulose","लैक्टुलोज़","","Lactiwell",0,"100 ml","100 मिली",9,80,110,"solution लैक्टुलोज"],
  [3,"Saline nasal drops","सलाइन नेज़ल ड्रॉप्स","0.65%","Nasomist",2,"10 ml","10 मिली",0,22,34,"sodium chloride saline nasal नाक सलाइन"],
  [5,"Sterile gauze","स्टेराइल गॉज़","","SoftWrap",3,"5 pads","5 पैड",27,23,30,"gauze dressing cotton bandage पट्टी गॉज"],
  [0,"Vitamin C","विटामिन सी","500 mg","Citriva",1,"15 tablets","15 टैबलेट",24,29,42,"ascorbic acid chewable एस्कॉर्बिक एसिड"],
  [0,"Calcium carbonate","कैल्शियम कार्बोनेट","500 mg","Calcivia",0,"15 tablets","15 टैबलेट",19,37,56,"calcium"],
  [0,"Folic acid","फ़ोलिक एसिड","5 mg","FoliRise",1,"10 tablets","10 टैबलेट",16,12,18,"folate vitamin b9 फोलिक एसिड"],
  [1,"Omeprazole","ओमेप्राज़ोल","20 mg","Omevia",0,"10 capsules","10 कैप्सूल",21,31,45,"ओमेप्राजोल"],
  [1,"Vitamin E","विटामिन ई","400 mg","E-Bright",1,"10 capsules","10 कैप्सूल",0,26,38,"tocopherol softgel"],
  [1,"Vitamin B complex","विटामिन बी कॉम्प्लेक्स","","Vita Eight",1,"10 capsules","10 कैप्सूल",11,32,49,"b vitamins b-complex बी कॉम्प्लेक्स"],
  [2,"Paracetamol","पैरासिटामोल","120 mg/5 ml","ParaEase Liquid",0,"60 ml","60 मिली",25,25,38,"liquid acetaminophen pcm suspension पेरासिटामोल पैरासीटामोल"],
  [2,"Cetirizine","सिट्रीज़ीन","5 mg/5 ml","Cetriva Liquid",1,"60 ml","60 मिली",7,26,39,"cetirizine hydrochloride सेटिरिज़िन सिट्रीजीन"],
  [2,"Zinc gluconate","ज़िंक ग्लूकोनेट","","Zinovia",1,"100 ml","100 मिली",0,47,62,"zinc syrup जिंक"],
  [3,"Carboxymethylcellulose","कार्बोक्सीमिथाइलसेलुलोज़","0.5%","ClearBlink",2,"10 ml","10 मिली",15,68,92,"eye drops artificial tears cmc आँख आई ड्रॉप"],
  [3,"Vitamin D3 drops","विटामिन डी3 ड्रॉप्स","400 IU/ml","D-Sun Drops",1,"15 ml","15 मिली",8,58,79,"cholecalciferol oral"],
  [3,"Hypromellose eye drops","हाइप्रोमेलोज़ आई ड्रॉप्स","0.3%","Blinkdew",2,"10 ml","10 मिली",10,72,95,"eye drops artificial tears आँख"],
  [4,"Clotrimazole","क्लोट्रिमाज़ोल","1%","Clotiva",2,"15 g tube","15 ग्राम ट्यूब",20,32,47,"clotrimazole cream क्लोट्रिमाजोल"],
  [4,"Zinc oxide","ज़िंक ऑक्साइड","10%","ZincShield",2,"30 g tube","30 ग्राम ट्यूब",17,40,65,"barrier cream जिंक"],
  [4,"Aloe vera cream","एलोवेरा क्रीम","","AloeSpring",2,"50 g tube","50 ग्राम ट्यूब",14,64,85,"aloe moisturiser moisturizer एलो वेरा"],
  [4,"Urea cream","यूरिया क्रीम","10%","SoftDerm",2,"30 g tube","30 ग्राम ट्यूब",0,70,90,"emollient"],
  [5,"Adhesive bandages","चिपकने वाली पट्टियाँ","","CareStrip",3,"10 strips","10 पट्टियाँ",36,18,26,"band aid bandaid adhesive bandage पट्टी बैंडेज"],
  [5,"Absorbent cotton","रुई","","SoftWrap Cotton",3,"50 g roll","50 ग्राम रोल",30,24,35,"cotton wool रूई"],
  [5,"Oral rehydration salts","ओरल रिहाइड्रेशन साल्ट्स","","HydraMix",0,"1 sachet","1 सैशे",53,14,20,"ors o r s ओआरएस ओ आर एस"],
  [0,"Paracetamol","पैरासिटामोल","650 mg","ParaEase Plus",0,"15 tablets","15 टैबलेट",17,21,31,"acetaminophen pcm पेरासिटामोल पैरासीटामोल"],
  [0,"Loratadine","लोराटाडीन","10 mg","LoraMist",1,"10 tablets","10 टैबलेट",0,34,49,"loratadine लोराटाडिन"],
  [1,"Methylcobalamin","मिथाइलकोबालामिन","1,500 mcg","B-Twelve",1,"10 capsules","10 कैप्सूल",16,63,87,"vitamin b12 विटामिन बी12"],
  [2,"Ambroxol","एम्ब्रोक्सोल","30 mg/5 ml","Ambrova",0,"100 ml","100 मिली",12,39,58,"ambroxol hydrochloride"],
  [5,"Elastic crepe bandage","क्रेप बैंडेज","","FlexWrap",3,"1 roll · 8 cm","1 रोल · 8 सेमी",12,76,97,"पट्टी elastic bandage"]
].map(([form,en,hi,strength,brand,maker,pack,packHi,qty,ptr,ptc,aliases]) =>
  ({form,en,hi,strength,brand,maker:manufacturers[maker],pack,packHi,qty,ptr,ptc,aliases}));
